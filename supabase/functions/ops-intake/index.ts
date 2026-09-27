// Signed intake for outside systems: picks, restock runs, heartbeats, Slack watch status/events, control acks.
// Headers: x-ops-source (trendspotter|gb|muse|restock|slackwatch), x-ops-signature = hex HMAC-SHA256(raw body, OPS_SECRET_<SOURCE>)
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { audit, hmacHex, raiseAlert, safeEqual, svc } from "../_shared/ops.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const SOURCES = ["trendspotter", "gb", "muse", "restock", "slackwatch"] as const;
const url = z.string().url().max(2000);

const Match = z.object({
  supplier: z.enum(["cj", "trendsi"]), supplier_product_id: z.string().max(200), supplier_url: url.nullable().optional(),
  cost: z.number().nonnegative().nullable().optional(), currency: z.string().max(8).nullable().optional(),
  warehouse: z.string().max(200).nullable().optional(), available_quantity: z.number().int().nullable().optional(),
  shipping_estimate: z.string().max(200).nullable().optional(), variants: z.any().optional(), media: z.array(url).max(20).optional(),
});
const Pick = z.object({
  source: z.enum(["trendspotter", "gb", "muse"]), external_id: z.string().min(1).max(200), submitted_at: z.string().datetime(),
  product_name: z.string().min(1).max(300), trend_summary: z.string().max(4000).default(""), evidence_urls: z.array(url).max(20).default([]),
  image_url: url.nullable().optional(), score: z.number().nullable().optional(), proposed_price: z.number().positive().nullable().optional(),
  supplier_matches: z.array(Match).max(10).default([]),
  gb_decision: z.enum(["approved", "rejected", "needs_review"]).nullable().optional(), gb_notes: z.string().max(4000).nullable().optional(),
});
const Run = z.object({
  external_id: z.string().max(200), supplier: z.string().max(40).default("cj"),
  status: z.enum(["scheduled", "running", "complete", "partial", "blocked", "failed", "cancelled", "overdue"]),
  scheduled_at: z.string().datetime().nullable().optional(), started_at: z.string().datetime().nullable().optional(),
  completed_at: z.string().datetime().nullable().optional(), target_categories: z.array(z.string().max(100)).default([]),
  target_count: z.number().int().nullable().optional(), actual_count: z.number().int().nullable().optional(),
  results: z.any().optional(), error_summary: z.string().max(2000).nullable().optional(),
  events: z.array(z.object({ event: z.string().max(200), detail: z.any().optional(), at: z.string().datetime().optional() })).max(200).default([]),
  next_run_at: z.string().datetime().nullable().optional(), next_subset: z.array(z.string()).optional(), schedule: z.any().optional(),
});
const Envelope = z.object({
  kind: z.enum(["pick", "run", "heartbeat", "slack_status", "slack_event", "control_ack", "integration_status"]),
  idempotency_key: z.string().min(8).max(200), data: z.any(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const source = req.headers.get("x-ops-source") ?? "";
  if (!(SOURCES as readonly string[]).includes(source)) return json({ error: "unknown_source" }, 401);
  const secret = Deno.env.get(`OPS_SECRET_${source.toUpperCase()}`);
  if (!secret) return json({ error: "not_configured" }, 500);
  const raw = await req.text();
  if (raw.length > 200_000) return json({ error: "too_large" }, 413);
  const sig = req.headers.get("x-ops-signature") ?? "";
  const db = svc();
  if (!safeEqual(sig, await hmacHex(secret, raw))) {
    await raiseAlert(db, { severity: "high", kind: "webhook_rejected", title: `Rejected unsigned request from ${source}`, source, dedupe_key: `sig:${source}`, next_action: "Check the signing secret in the sending system." });
    return json({ error: "bad_signature" }, 401);
  }
  let env;
  try { env = Envelope.parse(JSON.parse(raw)); } catch (e) { return json({ error: "invalid_payload", detail: String(e).slice(0, 500) }, 400); }

  const { error: dup } = await db.from("intake_requests").insert({ idempotency_key: env.idempotency_key, source, kind: env.kind });
  if (dup) return json({ ok: true, duplicate: true });
  const now = new Date().toISOString();

  try {
    if (env.kind === "pick") {
      const p = Pick.parse(env.data);
      const status = p.gb_decision === "approved" ? "gb_approved" : p.gb_decision === "rejected" ? "rejected" : "new";
      const { data: row, error } = await db.from("trend_picks").insert({
        source: p.source, external_id: p.external_id, submitted_at: p.submitted_at, product_name: p.product_name,
        trend_summary: p.trend_summary, evidence_urls: p.evidence_urls, image_url: p.image_url ?? null, score: p.score ?? null,
        proposed_price: p.proposed_price ?? null, gb_decision: p.gb_decision ?? null, gb_notes: p.gb_notes ?? null,
        gb_decided_at: p.gb_decision ? now : null, status, owner: p.gb_decision === "approved" ? "muse" : "gb",
      }).select("id").single();
      if (error) return json({ error: error.code === "23505" ? "duplicate_pick" : error.message }, error.code === "23505" ? 409 : 500);
      if (p.supplier_matches.length) await db.from("supplier_matches").insert(p.supplier_matches.map((m) => ({ ...m, trend_pick_id: row.id })));
      await db.from("agent_actors").update({ last_seen_at: now, last_handoff_at: now, status: "active" }).eq("key", p.source);
      await audit(db, { actor_type: "agent", actor_id: p.source, action: "pick.received", resource_type: "trend_pick", resource_id: row.id, request_id: env.idempotency_key, source, after: { product_name: p.product_name, status } });
      return json({ ok: true, id: row.id });
    }
    if (env.kind === "run") {
      const r = Run.parse(env.data);
      const { events, next_run_at, next_subset, schedule, ...fields } = r;
      const { data: run, error } = await db.from("restock_runs").upsert({ ...fields, actor: source }, { onConflict: "external_id" }).select("id").single();
      if (error) throw error;
      if (events.length) await db.from("run_events").insert(events.map((e) => ({ run_id: run.id, event: e.event, detail: e.detail ?? null, at: e.at ?? now })));
      await db.from("integrations").update({ metadata: { next_run_at: next_run_at ?? null, next_subset: next_subset ?? null, schedule: schedule ?? null }, last_success_at: now, status: r.status === "failed" || r.status === "blocked" ? "degraded" : "healthy", updated_at: now }).eq("provider", r.supplier);
      if (["partial", "failed", "blocked", "overdue"].includes(r.status))
        await raiseAlert(db, { severity: r.status === "partial" ? "medium" : "high", kind: `run_${r.status}`, title: `Restock run ${r.status}: ${r.error_summary ?? r.external_id}`, source, related_type: "restock_run", related_id: run.id, owner: "muse", next_action: "Open the run and retry failed items.", dedupe_key: `run:${r.external_id}` });
      await audit(db, { actor_type: "system", actor_id: source, action: `run.${r.status}`, resource_type: "restock_run", resource_id: run.id, request_id: env.idempotency_key, source, after: { actual: r.actual_count, target: r.target_count } });
      return json({ ok: true, id: run.id });
    }
    if (env.kind === "heartbeat") {
      const h = z.object({ agent: z.enum(["trendspotter", "gb", "muse"]), status: z.string().max(40).default("online"), error: z.string().max(1000).nullable().optional() }).parse(env.data);
      await db.from("agent_actors").update({ last_seen_at: now, status: h.status, last_error: h.error ?? null }).eq("key", h.agent);
      return json({ ok: true });
    }
    if (env.kind === "slack_status") {
      const s = z.object({
        workspace: z.string().max(200).optional(), channel: z.string().max(200).optional(), bot_identity: z.string().max(200).optional(),
        enabled: z.boolean().optional(), poll_cadence_seconds: z.number().int().optional(), last_poll_at: z.string().datetime().optional(),
        last_mention_at: z.string().datetime().nullable().optional(), last_reply_at: z.string().datetime().nullable().optional(),
        lag_seconds: z.number().int().nullable().optional(), last_error: z.string().max(2000).nullable().optional(),
        scopes: z.record(z.boolean()).optional(),
      }).parse(env.data);
      await db.from("slack_watch_status").upsert({ id: "main", ...s, updated_at: now });
      await db.from("integrations").update({ status: s.last_error ? "degraded" : "healthy", last_success_at: s.last_error ? undefined : now, last_error_at: s.last_error ? now : undefined, last_error_summary: s.last_error ?? null, updated_at: now }).eq("provider", "slack");
      if (s.last_error) await raiseAlert(db, { severity: "high", kind: "slack_watch_error", title: `Slack watch error: ${s.last_error.slice(0, 140)}`, source, dedupe_key: "slack:error", next_action: "Check the watch job and bot token scopes." });
      return json({ ok: true });
    }
    if (env.kind === "slack_event") {
      const e = z.object({ actor: z.string().max(100), channel: z.string().max(100), text_excerpt: z.string().max(500), related_type: z.string().max(40).optional(), related_id: z.string().max(100).optional(), result: z.string().max(100), policy_conflict: z.boolean().optional() }).parse(env.data);
      const { policy_conflict, ...row } = e;
      await db.from("slack_events").insert(row);
      if (policy_conflict) await raiseAlert(db, { severity: "high", kind: "policy_conflict", title: `Policy conflict from ${e.actor}: "${e.text_excerpt.slice(0, 160)}"`, source, owner: "cody", next_action: "Decide in Automation & policies. Nothing was executed." });
      return json({ ok: true });
    }
    if (env.kind === "integration_status") {
      const s = z.object({ provider: z.enum(["cj", "trendsi"]), status: z.enum(["healthy", "degraded", "blocked", "stale", "disconnected", "unknown"]), error: z.string().max(2000).nullable().optional(), metadata: z.record(z.any()).optional() }).parse(env.data);
      await db.from("integrations").update({ status: s.status, last_success_at: s.status === "healthy" ? now : undefined, last_error_at: s.error ? now : undefined, last_error_summary: s.error ?? null, ...(s.metadata ? { metadata: s.metadata } : {}), updated_at: now }).eq("provider", s.provider);
      if (["disconnected", "blocked"].includes(s.status)) await raiseAlert(db, { severity: "high", kind: "supplier_disconnected", title: `${s.provider} is ${s.status}`, source, dedupe_key: `sup:${s.provider}`, next_action: "Open Suppliers for the fix." });
      return json({ ok: true });
    }
    const a = z.object({ id: z.string().uuid(), status: z.enum(["acknowledged", "done", "failed"]) }).parse(env.data);
    await db.from("control_requests").update({ status: a.status, acknowledged_at: now }).eq("id", a.id);
    await audit(db, { actor_type: "system", actor_id: source, action: `control.${a.status}`, resource_type: "control_request", resource_id: a.id, source });
    return json({ ok: true });
  } catch (e) {
    await db.from("intake_requests").delete().eq("idempotency_key", env.idempotency_key);
    if (e instanceof z.ZodError) return json({ error: "invalid_payload", detail: e.flatten() }, 400);
    console.error("ops-intake failed", e);
    return json({ error: "internal_error" }, 500);
  }
});

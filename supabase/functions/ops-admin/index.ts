// Admin-only ops actions for the command center. Every write is audited.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { adminGql, publishEverywhere, storefrontGql, storefrontProducts } from "../_shared/shopify-admin.ts";
import { audit, qualityScan, raiseAlert, svc } from "../_shared/ops.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const uuid = z.string().uuid();
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("shopify_overview") }),
  z.object({ action: z.literal("catalog") }),
  z.object({ action: z.literal("pick_update"), id: uuid, patch: z.object({
    status: z.enum(["new", "needs_data", "gb_approved", "ready_to_list", "rejected", "archived"]).optional(),
    gb_decision: z.enum(["approved", "rejected", "needs_review"]).optional(), gb_notes: z.string().max(4000).optional(),
    selected_match_id: uuid.nullable().optional(), proposed_price: z.number().positive().nullable().optional(),
  }) }),
  z.object({ action: z.literal("pick_duplicate_check"), id: uuid }),
  z.object({ action: z.literal("pick_quality"), id: uuid }),
  z.object({ action: z.literal("pick_list"), id: uuid }),
  z.object({ action: z.literal("alert_update"), id: uuid, status: z.enum(["open", "acknowledged", "resolved"]), owner: z.string().max(40).optional(), note: z.string().max(2000).optional() }),
  z.object({ action: z.literal("control_request"), target: z.enum(["restock", "slackwatch", "trendsi", "cj"]), command: z.enum(["pause", "resume", "cancel_run", "retry_failed", "run_next_now", "recheck"]), params: z.record(z.any()).optional() }),
  z.object({ action: z.literal("purchase_create"), description: z.string().min(3).max(1000), amount: z.number().nonnegative().nullable(), trend_pick_id: uuid.nullable().optional() }),
  z.object({ action: z.literal("purchase_decide"), id: uuid, decision: z.enum(["approved", "rejected"]) }),
  z.object({ action: z.literal("policy_update"), key: z.string().min(1).max(60), value: z.any() }),
  z.object({ action: z.literal("note_save"), shopify_product_id: z.string().startsWith("gid://shopify/Product/"), note: z.string().max(4000), supplier: z.string().max(40).nullable().optional(), supplier_sku: z.string().max(100).nullable().optional(), listing_source: z.string().max(40).nullable().optional() }),
  z.object({ action: z.literal("shopify_recheck") }),
]);

async function dupCheck(name: string) {
  const q = name.replace(/["\\]/g, "").split(/\s+/).slice(0, 6).join(" ");
  const d = await adminGql(`query($q:String!){ products(first:5, query:$q){ nodes{ id title handle status } } }`, { q: `title:*${q}*` });
  return d.products.nodes as { id: string; title: string }[];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sign in required" }, 401);
  const uc = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: c, error: ae } = await uc.auth.getClaims(auth.slice(7));
  if (ae || !c?.claims?.sub) return json({ error: "Sign in required" }, 401);
  const uid = c.claims.sub as string;
  const { data: isAdmin } = await uc.rpc("has_role", { _user_id: uid, _role: "admin" });
  const db = svc();
  if (!isAdmin) {
    await audit(db, { actor_type: "user", actor_id: uid, action: "unauthorized_attempt", result: "rejected", source: "ops-admin" });
    return json({ error: "Admins only" }, 403);
  }
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return json({ error: "Invalid request", detail: p.error.flatten() }, 400);
  const b = p.data;
  const now = new Date().toISOString();
  const A = (x: Omit<Parameters<typeof audit>[1], "actor_type">) => audit(db, { actor_type: "user", actor_id: uid, source: "dashboard", ...x });

  try {
    if (b.action === "shopify_overview") {
      const out: Record<string, unknown> = { fetched_at: now };
      const since = (d: number) => new Date(Date.now() - d * 864e5).toISOString();
      const tryit = async (k: string, f: () => Promise<unknown>) => { try { out[k] = { ok: true, value: await f() }; } catch (e) { out[k] = { ok: false, reason: String(e instanceof Error ? e.message : e).slice(0, 200) }; } };
      await tryit("active_products", async () => (await adminGql(`{ productsCount(query:"status:active"){ count } }`)).productsCount.count);
      await tryit("added_24h", async () => (await adminGql(`query($q:String!){ productsCount(query:$q){ count } }`, { q: `created_at:>'${since(1)}'` })).productsCount.count);
      await tryit("stock", async () => {
        const d = await adminGql(`{ products(first:250, query:"status:active"){ nodes{ totalInventory tracksInventory } } }`);
        const n = d.products.nodes.filter((x: { tracksInventory: boolean }) => x.tracksInventory);
        return { out: n.filter((x: { totalInventory: number }) => x.totalInventory <= 0).length, low: n.filter((x: { totalInventory: number }) => x.totalInventory > 0 && x.totalInventory <= 5).length, tracked: n.length };
      });
      await tryit("orders", async () => {
        const d = await adminGql(`query($q:String!){ orders(first:250, query:$q, sortKey:CREATED_AT, reverse:true){ nodes{ createdAt totalPriceSet{ shopMoney{ amount currencyCode } } } } }`, { q: `created_at:>'${since(30)}'` });
        return d.orders.nodes.map((o: { createdAt: string; totalPriceSet: { shopMoney: { amount: string; currencyCode: string } } }) => ({ at: o.createdAt, amount: Number(o.totalPriceSet.shopMoney.amount), currency: o.totalPriceSet.shopMoney.currencyCode }));
      });
      await tryit("recent_products", async () => (await adminGql(`query($q:String!){ products(first:250, query:$q){ nodes{ createdAt tags } } }`, { q: `created_at:>'${since(30)}'` })).products.nodes);
      // Fallback: when the Admin token is invalid, fill product/stock keys from the Storefront API (real public catalog data).
      const adminOk = (out.active_products as { ok: boolean }).ok;
      if (!adminOk) {
        try {
          const sf = await storefrontProducts();
          const tracked = sf.filter((p) => p.variants.nodes.some((v) => v.quantityAvailable !== null));
          const trackedTotals = tracked.map((p) => p.variants.nodes.reduce((s, v) => s + (v.quantityAvailable ?? 0), 0));
          if (!(out.active_products as { ok: boolean }).ok) out.active_products = { ok: true, value: sf.length, via: "storefront" };
          if (!(out.added_24h as { ok: boolean }).ok) out.added_24h = { ok: true, value: sf.filter((p) => p.createdAt > since(1)).length, via: "storefront" };
          if (!(out.stock as { ok: boolean }).ok) out.stock = { ok: true, value: { out: trackedTotals.filter((t) => t <= 0).length, low: trackedTotals.filter((t) => t > 0 && t <= 5).length, tracked: tracked.length }, via: "storefront" };
          if (!(out.recent_products as { ok: boolean }).ok) out.recent_products = { ok: true, value: sf.filter((p) => p.createdAt > since(30)).map((p) => ({ createdAt: p.createdAt, tags: p.tags })), via: "storefront" };
          out.via = "storefront";
        } catch { /* storefront fallback unavailable — leave reasons in place */ }
      }
      const ok = (out.active_products as { ok: boolean }).ok;
      await db.from("integrations").update(ok ? { status: "healthy", last_success_at: now, updated_at: now } : { status: "degraded", last_error_at: now, last_error_summary: (out.active_products as { reason: string }).reason, updated_at: now }).eq("provider", "shopify");
      if (!ok) await raiseAlert(db, { severity: "high", kind: "shopify_sync", title: "Shopify sync failed", source: "shopify", dedupe_key: "shopify:sync", next_action: "Check the Shopify admin token." });
      return json(out);
    }
    if (b.action === "shopify_recheck") {
      await adminGql(`{ shop { name } }`);
      await db.from("integrations").update({ status: "healthy", last_success_at: now, updated_at: now }).eq("provider", "shopify");
      await A({ action: "integration.recheck", resource_type: "integration", resource_id: "shopify" });
      return json({ ok: true });
    }
    if (b.action === "catalog") {
      const admin_base = "https://admin.shopify.com/store/shopbotify/products/";
      try {
        const d = await adminGql(`{ products(first:250, sortKey:CREATED_AT, reverse:true){ nodes{
          id title handle status productType tags createdAt totalInventory tracksInventory
          featuredMedia{ preview{ image{ url } } }
          priceRangeV2{ minVariantPrice{ amount currencyCode } maxVariantPrice{ amount } }
          variants(first:30){ nodes{ id title sku price inventoryQuantity } }
          resourcePublicationsV2(first:10){ nodes{ isPublished publication{ name } } }
        } } }`);
        return json({ products: d.products.nodes, fetched_at: now, admin_base });
      } catch {
        // Fallback: mirror exactly what the public storefront shows (published products, live availability).
        const products: unknown[] = [];
        let c: string | null = null;
        for (let i = 0; i < 10; i++) {
          const d = await storefrontGql(`query($c:String){ products(first:250, after:$c, sortKey:CREATED_AT, reverse:true){ nodes{
            id title handle productType tags createdAt featuredImage{ url }
            priceRange{ minVariantPrice{ amount currencyCode } maxVariantPrice{ amount } }
            variants(first:30){ nodes{ id title sku price{ amount } quantityAvailable availableForSale } }
          } pageInfo{ hasNextPage endCursor } } }`, { c });
          for (const p of d.products.nodes) {
            const vs = p.variants.nodes;
            const tracked = vs.some((v: { quantityAvailable: number | null }) => v.quantityAvailable !== null);
            products.push({
              id: p.id, title: p.title, handle: p.handle, status: "ACTIVE", productType: p.productType, tags: p.tags, createdAt: p.createdAt,
              tracksInventory: tracked,
              totalInventory: tracked ? vs.reduce((s: number, v: { quantityAvailable: number | null }) => s + (v.quantityAvailable ?? 0), 0) : null,
              featuredMedia: p.featuredImage ? { preview: { image: { url: p.featuredImage.url } } } : null,
              priceRangeV2: p.priceRange,
              variants: { nodes: vs.map((v: { id: string; title: string; sku: string | null; price: { amount: string }; quantityAvailable: number | null; availableForSale: boolean }) => ({ id: v.id, title: v.title, sku: v.sku, price: v.price.amount, inventoryQuantity: v.quantityAvailable ?? (v.availableForSale ? null : 0) })) },
              resourcePublicationsV2: { nodes: [{ isPublished: true, publication: { name: "Online Store" } }] },
            });
          }
          if (!d.products.pageInfo.hasNextPage) break;
          c = d.products.pageInfo.endCursor;
        }
        return json({ products, fetched_at: now, admin_base, via: "storefront" });
      }
    }
    if (b.action === "pick_update") {
      const { data: before } = await db.from("trend_picks").select("*").eq("id", b.id).single();
      const patch: Record<string, unknown> = { ...b.patch, updated_at: now };
      if (b.patch.gb_decision) { patch.gb_decided_at = now; if (!b.patch.status) patch.status = b.patch.gb_decision === "approved" ? "gb_approved" : b.patch.gb_decision === "rejected" ? "rejected" : "needs_data"; }
      if (patch.status === "gb_approved") patch.owner = "muse";
      const { error } = await db.from("trend_picks").update(patch).eq("id", b.id);
      if (error) throw error;
      await A({ action: "pick.update", resource_type: "trend_pick", resource_id: b.id, before: { status: before?.status, gb_decision: before?.gb_decision }, after: b.patch });
      return json({ ok: true });
    }
    if (b.action === "pick_duplicate_check") {
      const { data: pk } = await db.from("trend_picks").select("product_name").eq("id", b.id).single();
      const hits = await dupCheck(pk!.product_name);
      const result = { checked_at: now, matches: hits };
      await db.from("trend_picks").update({ duplicate_result: result, updated_at: now }).eq("id", b.id);
      await db.from("quality_checks").insert({ resource_type: "trend_pick", resource_id: b.id, check_type: "duplicate", result: hits.length ? "fail" : "pass", evidence: result, checked_by: uid });
      await A({ action: "pick.duplicate_check", resource_type: "trend_pick", resource_id: b.id, after: { matches: hits.length } });
      return json(result);
    }
    if (b.action === "pick_quality" || b.action === "pick_list") {
      const { data: pk } = await db.from("trend_picks").select("*, supplier_matches(*)").eq("id", b.id).single();
      if (!pk) return json({ error: "Not found" }, 404);
      const match = pk.supplier_matches.find((m: { id: string }) => m.id === pk.selected_match_id) ?? null;
      const banned = qualityScan(`${pk.product_name} ${pk.trend_summary ?? ""}`);
      const media: string[] = (match?.media as string[] | null) ?? [];
      const checks = [
        { check_type: "policy_words", result: banned.length ? "fail" : "pass", evidence: { hits: banned } },
        { check_type: "supplier_selected", result: match ? "pass" : "fail", evidence: { match_id: match?.id ?? null } },
        { check_type: "supplier_media", result: media.length ? "pass" : "fail", evidence: { count: media.length } },
        { check_type: "price_set", result: pk.proposed_price ? "pass" : "fail", evidence: { proposed_price: pk.proposed_price, cost: match?.cost ?? null } },
        { check_type: "gb_approved", result: pk.gb_decision === "approved" ? "pass" : "fail", evidence: { gb_decision: pk.gb_decision } },
      ];
      const dups = await dupCheck(pk.product_name);
      checks.push({ check_type: "duplicate", result: dups.length ? "fail" : "pass", evidence: { matches: dups } as never });
      await db.from("quality_checks").insert(checks.map((x) => ({ ...x, resource_type: "trend_pick", resource_id: b.id, checked_by: uid })));
      const failed = checks.filter((x) => x.result === "fail").map((x) => x.check_type);
      await db.from("trend_picks").update({ flags: failed, duplicate_result: { checked_at: now, matches: dups }, status: failed.length ? (banned.length || dups.length ? pk.status : "needs_data") : "ready_to_list", updated_at: now }).eq("id", b.id);
      if (banned.length) await raiseAlert(db, { severity: "medium", kind: "quality_gate", title: `Quality gate failed: ${pk.product_name} (${banned.join(", ")})`, related_type: "trend_pick", related_id: b.id, owner: "gb", next_action: "Reject the pick." });
      await A({ action: "pick.quality", resource_type: "trend_pick", resource_id: b.id, after: { failed } });
      if (b.action === "pick_quality" || failed.length) return json({ checks, failed, listed: false });

      const idem = `pick:${b.id}`;
      const { data: existing } = await db.from("listing_jobs").select("*").eq("idempotency_key", idem).maybeSingle();
      if (existing?.status === "active") return json({ error: "Already listed", shopify_product_id: existing.shopify_product_id }, 409);
      const job = existing
        ? (await db.from("listing_jobs").update({ status: "listing", attempt_count: existing.attempt_count + 1, started_at: now, error_code: null, error_summary: null }).eq("id", existing.id).select().single()).data
        : (await db.from("listing_jobs").insert({ trend_pick_id: b.id, supplier_match_id: match.id, status: "listing", attempt_count: 1, idempotency_key: idem, started_at: now }).select().single()).data;
      await db.from("trend_picks").update({ status: "listing" }).eq("id", b.id);
      try {
        const r = await adminGql(`mutation($p:ProductCreateInput!,$m:[CreateMediaInput!]){ productCreate(product:$p, media:$m){ product{ id variants(first:1){ nodes{ id } } } userErrors{ message } } }`, {
          p: { title: pk.product_name, descriptionHtml: `<p>${(pk.trend_summary ?? "").replace(/[<>&]/g, "")}</p>`, status: "ACTIVE", vendor: match.supplier.toUpperCase(), tags: ["Trending", `source:${pk.source}`, `supplier:${match.supplier}`] },
          m: media.slice(0, 10).map((u) => ({ originalSource: u, mediaContentType: "IMAGE" })),
        });
        if (r.productCreate.userErrors.length) throw new Error(r.productCreate.userErrors[0].message);
        const pid = r.productCreate.product.id; const vid = r.productCreate.product.variants.nodes[0]?.id;
        if (vid) await adminGql(`mutation($id:ID!,$v:[ProductVariantsBulkInput!]!){ productVariantsBulkUpdate(productId:$id, variants:$v){ userErrors{ message } } }`, { id: pid, v: [{ id: vid, price: String(pk.proposed_price), inventoryItem: { sku: match.supplier_product_id ?? undefined } }] });
        await publishEverywhere(pid);
        await db.from("listing_jobs").update({ status: "active", shopify_product_id: pid, completed_at: new Date().toISOString() }).eq("id", job!.id);
        await db.from("trend_picks").update({ status: "active", shopify_product_id: pid, updated_at: new Date().toISOString() }).eq("id", b.id);
        await db.from("product_notes").upsert({ shopify_product_id: pid, supplier: match.supplier, supplier_sku: match.supplier_product_id, listing_source: "gb_pick" });
        await A({ action: "listing.activated", resource_type: "shopify_product", resource_id: pid, after: { pick: b.id, price: pk.proposed_price } });
        return json({ ok: true, listed: true, shopify_product_id: pid });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        await db.from("listing_jobs").update({ status: "failed", error_code: "shopify_write", error_summary: msg.slice(0, 500), completed_at: new Date().toISOString() }).eq("id", job!.id);
        await db.from("trend_picks").update({ status: "failed" }).eq("id", b.id);
        await raiseAlert(db, { severity: "high", kind: "listing_failed", title: `Listing failed: ${pk.product_name}`, related_type: "trend_pick", related_id: b.id, owner: "muse", next_action: "Retry the listing. Check Shopify for a partial product first.", dedupe_key: `list:${b.id}` });
        await A({ action: "listing.failed", resource_type: "trend_pick", resource_id: b.id, result: "error", error_code: "shopify_write", error_message: msg.slice(0, 300) });
        return json({ error: msg }, 502);
      }
    }
    if (b.action === "alert_update") {
      if (b.status === "resolved" && !b.note?.trim()) return json({ error: "A resolution note is required" }, 400);
      const { data: before } = await db.from("alerts").select("status,owner").eq("id", b.id).single();
      await db.from("alerts").update({ status: b.status, ...(b.owner ? { owner: b.owner } : {}), ...(b.note ? { resolution_note: b.note } : {}) }).eq("id", b.id);
      await A({ action: `alert.${b.status}`, resource_type: "alert", resource_id: b.id, before, after: { status: b.status, owner: b.owner, note: b.note } });
      return json({ ok: true });
    }
    if (b.action === "control_request") {
      const { data } = await db.from("control_requests").insert({ target: b.target, command: b.command, params: b.params ?? null, requested_by: uid }).select("id").single();
      await A({ action: `control.requested.${b.command}`, resource_type: "control_request", resource_id: data!.id, after: { target: b.target, params: b.params } });
      return json({ ok: true, id: data!.id, note: "Request recorded. The outside job applies it when it next checks in." });
    }
    if (b.action === "purchase_create") {
      const { data } = await db.from("purchase_requests").insert({ description: b.description, amount: b.amount, trend_pick_id: b.trend_pick_id ?? null, requested_by: uid }).select("id").single();
      await raiseAlert(db, { severity: "high", kind: "purchase_approval", title: `Purchase approval requested: ${b.description.slice(0, 120)}`, related_type: "purchase_request", related_id: data!.id, owner: "cody", next_action: "Approve or reject in Automation & policies." });
      await A({ action: "purchase.requested", resource_type: "purchase_request", resource_id: data!.id, after: { amount: b.amount } });
      return json({ ok: true });
    }
    if (b.action === "purchase_decide") {
      await db.from("purchase_requests").update({ status: b.decision, decided_by: uid, decided_at: now }).eq("id", b.id).eq("status", "requested");
      await A({ action: `purchase.${b.decision}`, resource_type: "purchase_request", resource_id: b.id, after: { note: "Decision recorded only. No order was placed." } });
      return json({ ok: true });
    }
    if (b.action === "policy_update") {
      const { data: cur } = await db.from("policies").select("*").eq("key", b.key).order("version", { ascending: false }).limit(1).maybeSingle();
      const version = (cur?.version ?? 0) + 1;
      await db.from("policies").insert({ key: b.key, value: b.value ?? null, version });
      await A({ action: "policy.update", resource_type: "policy", resource_id: b.key, before: cur?.value ?? null, after: b.value, request_id: `v${version}` });
      return json({ ok: true, version });
    }
    // note_save
    const { data: before } = await db.from("product_notes").select("*").eq("shopify_product_id", b.shopify_product_id).maybeSingle();
    await db.from("product_notes").upsert({ shopify_product_id: b.shopify_product_id, note: b.note, supplier: b.supplier ?? before?.supplier ?? null, supplier_sku: b.supplier_sku ?? before?.supplier_sku ?? null, listing_source: b.listing_source ?? before?.listing_source ?? null, updated_at: now });
    await A({ action: "product.note", resource_type: "shopify_product", resource_id: b.shopify_product_id, before: before?.note ?? null, after: b.note });
    return json({ ok: true });
  } catch (e) {
    console.error("ops-admin failed", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

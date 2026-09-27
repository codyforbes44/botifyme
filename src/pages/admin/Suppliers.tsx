import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ago, Card, Empty, opsCall, PageTitle, Pill, useOpsTable, when } from "@/lib/ops";
import { requestControl } from "./Runs";

export const Suppliers = () => {
  const qc = useQueryClient();
  const ints = useOpsTable("integrations");
  const jobs = useOpsTable("listing_jobs");
  const checks = useOpsTable("quality_checks", { order: "checked_at", limit: 500 });
  const recheck = async (p: string) => {
    if (p === "shopify") { try { await opsCall({ action: "shopify_recheck" }); toast.success("Shopify connection is healthy"); } catch (e) { toast.error((e as Error).message); } }
    else await requestControl(p, "recheck", `Recheck ${p} connection`);
    qc.invalidateQueries({ queryKey: ["ops"] });
  };
  const dupRejects = checks.data?.filter((c) => c.check_type === "duplicate" && c.result === "fail").length ?? 0;
  const done = jobs.data?.filter((j) => j.status === "active") ?? [];
  const failed = jobs.data?.filter((j) => j.status === "failed") ?? [];
  const reasons = Object.entries(failed.reduce((m: Record<string, number>, j) => ({ ...m, [j.error_summary?.slice(0, 60) ?? "unknown"]: (m[j.error_summary?.slice(0, 60) ?? "unknown"] ?? 0) + 1 }), {}));

  return (
    <>
      <PageTitle title="Suppliers" sub="Connection health as last reported. Nothing is disconnected from here." />
      {!ints.data ? <p className="text-muted-foreground">Loading…</p> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {ints.data.filter((i) => i.provider !== "slack").map((i) => {
            const m: any = i.metadata ?? {}; const cap: any = i.capabilities ?? {};
            return (
              <Card key={i.id} title={i.display_name} action={<Pill v={i.status} />}>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted-foreground">Store</dt><dd>{m.store ?? (i.provider === "trendsi" ? "Not linked" : "—")}</dd>
                  <dt className="text-muted-foreground">Last success</dt><dd>{ago(i.last_success_at)}</dd>
                  <dt className="text-muted-foreground">Last error</dt><dd>{i.last_error_at ? when(i.last_error_at) : "—"}</dd>
                  <dt className="text-muted-foreground">Listing</dt><dd className="capitalize">{cap.listing ?? "unavailable"}</dd>
                  <dt className="text-muted-foreground">Inventory sync</dt><dd className="capitalize">{cap.inventory ?? "unavailable"}</dd>
                  {m.plan && <><dt className="text-muted-foreground">Plan</dt><dd className="capitalize">{m.plan}</dd></>}
                </dl>
                {i.last_error_summary && <p className="mt-3 border-l-2 border-destructive pl-3 text-sm">{i.last_error_summary}</p>}
                {m.resolution && <p className="mt-2 text-sm text-muted-foreground"><b className="text-foreground">How to fix:</b> {m.resolution}</p>}
                {i.provider === "cj" && (
                  <div className="mt-3 border-t border-border pt-3 text-sm">
                    <p>Listed via dashboard: {done.length} · failed: {failed.length} · duplicate rejections: {dupRejects}</p>
                    <p className="text-xs text-muted-foreground">Last successful: {done[0] ? when(done[0].completed_at) : "—"}</p>
                    {reasons.length > 0 && <ul className="mt-1 text-xs text-muted-foreground">{reasons.map(([r, n]) => <li key={r}>{String(n)}× {r}</li>)}</ul>}
                    <p className="mt-1 text-xs text-muted-foreground">History: manual CJ listing has been slow and sometimes needs type/tag fixes in Shopify.</p>
                  </div>
                )}
                <Button size="sm" variant="outline" className="mt-4" onClick={() => recheck(i.provider)}>Recheck connection</Button>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
};

export const Agents = () => {
  const agents = useOpsTable("agent_actors");
  const picks = useOpsTable("trend_picks", { select: "owner,status" });
  const slack = useOpsTable("slack_watch_status");
  const ev = useOpsTable("slack_events", { order: "at", limit: 100 });
  const s = slack.data?.[0];
  const backlog = (k: string) => picks.data?.filter((p) => p.owner === k && !["active", "rejected", "archived"].includes(p.status)).length ?? 0;
  const live = (t?: string | null) => t && Date.now() - new Date(t).getTime() < 15 * 60e3;

  return (
    <>
      <PageTitle title="Agents & Slack" sub="An agent only shows as online when it has checked in within the last 15 minutes." />
      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {agents.data?.map((a) => (
          <Card key={a.id} title={a.display_name} action={<Pill v={a.key === "cody" ? "owner" : live(a.last_seen_at) ? "online" : a.last_seen_at ? "stale" : "unknown"} />}>
            <p className="text-sm">{a.role}</p>
            <ul className="mt-2 list-disc pl-4 text-xs text-muted-foreground">{(a.capabilities as string[]).map((c) => <li key={c}>{c}</li>)}</ul>
            {a.key !== "cody" && <p className="mt-2 text-xs">Last seen {ago(a.last_seen_at)} · handoff {ago(a.last_handoff_at)} · backlog {backlog(a.key)}</p>}
            {a.last_error && <p className="mt-1 text-xs text-destructive">{a.last_error}</p>}
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Slack mention watch" action={<Pill v={!s ? "unknown" : s.last_error ? "degraded" : live(s.last_poll_at) ? "healthy" : "stale"} />}>
          {!s ? <Empty>The watch hasn't reported in yet.</Empty> : (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Workspace / channel</dt><dd>{s.workspace ?? "—"} / {s.channel ?? "—"}</dd>
              <dt className="text-muted-foreground">Bot</dt><dd>{s.bot_identity ?? "—"}</dd>
              <dt className="text-muted-foreground">Enabled</dt><dd>{s.enabled == null ? "—" : s.enabled ? "Yes" : "No"}</dd>
              <dt className="text-muted-foreground">Cadence</dt><dd>{s.poll_cadence_seconds ? `${Math.round(s.poll_cadence_seconds / 60)} min` : "—"}</dd>
              <dt className="text-muted-foreground">Last poll</dt><dd>{ago(s.last_poll_at)}</dd>
              <dt className="text-muted-foreground">Last mention</dt><dd>{ago(s.last_mention_at)}</dd>
              <dt className="text-muted-foreground">Last reply</dt><dd>{ago(s.last_reply_at)}</dd>
              <dt className="text-muted-foreground">Lag</dt><dd>{s.lag_seconds != null ? `${s.lag_seconds}s` : "—"}</dd>
              {s.last_error && <><dt className="text-muted-foreground">Last error</dt><dd className="text-destructive">{s.last_error}</dd></>}
            </dl>
          )}
          {s?.scopes && <ul className="mt-3 space-y-1 border-t border-border pt-3 text-sm">{Object.entries(s.scopes as Record<string, boolean>).map(([k, ok]) => <li key={k} className="flex justify-between"><code className="text-xs">{k}</code><Pill v={ok ? "pass" : "fail"} /></li>)}</ul>}
        </Card>
        <Card title="Operational messages">
          {!ev.data?.length ? <Empty>No Botify messages ingested yet.</Empty> : <ul className="max-h-96 space-y-2 overflow-y-auto text-sm">{ev.data.map((e) => <li key={e.id}><span className="text-xs text-muted-foreground">{when(e.at)} · {e.channel} · {e.actor}</span><p>{e.text_excerpt}</p><Pill v={e.result} /></li>)}</ul>}
        </Card>
      </div>
    </>
  );
};

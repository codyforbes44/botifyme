import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, Empty, opsCall, PageTitle, Pill, useOpsTable, when, ago } from "@/lib/ops";

export const requestControl = async (target: string, command: string, label: string, params?: Record<string, unknown>) => {
  if (!confirm(`${label}?\n\nThis records a request. The outside job applies it the next time it checks in.`)) return false;
  try { const r = await opsCall({ action: "control_request", target, command, params }); toast.success(r.note); return true; }
  catch (e) { toast.error((e as Error).message); return false; }
};

const Runs = () => {
  const qc = useQueryClient();
  const runs = useOpsTable("restock_runs", { order: "created_at", limit: 100 });
  const events = useOpsTable("run_events", { order: "at", limit: 500 });
  const ctrl = useOpsTable("control_requests", { order: "created_at", limit: 20 });
  const cj = useOpsTable("integrations");
  const [openId, setOpenId] = useState<string | null>(null);
  const meta: any = cj.data?.find((i) => i.provider === "cj")?.metadata ?? {};
  const act = async (cmd: string, label: string, params?: Record<string, unknown>) => { if (await requestControl("restock", cmd, label, params)) qc.invalidateQueries({ queryKey: ["ops"] }); };
  const dur = (r: any) => r.started_at && r.completed_at ? `${Math.round((new Date(r.completed_at).getTime() - new Date(r.started_at).getTime()) / 60000)}m` : "—";

  return (
    <>
      <PageTitle title="Restock runs" sub="Reported by the CJ restock job running outside this app." />
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card title="Schedule (from scheduler)">
          {meta.schedule ? <pre className="overflow-x-auto text-xs">{JSON.stringify(meta.schedule, null, 2)}</pre> : <p className="text-sm text-muted-foreground">The scheduler hasn't reported its config yet. Expected: about every 3 hours, 4 categories per run, 2 products each.</p>}
          <p className="mt-2 text-sm">Next run: {meta.next_run_at ? when(meta.next_run_at) : "Unknown"} · Next subset: {meta.next_subset?.join(", ") ?? "Unknown"}</p>
        </Card>
        <Card title="Controls (requests)">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => act("pause", "Pause future runs")}>Pause</Button>
            <Button size="sm" variant="outline" onClick={() => act("resume", "Resume future runs")}>Resume</Button>
            <Button size="sm" onClick={() => act("run_next_now", "Run the next category subset now")}>Run next subset now</Button>
          </div>
          <ul className="mt-3 space-y-1 text-xs">{ctrl.data?.filter((c) => c.target === "restock").slice(0, 6).map((c) => <li key={c.id}>{ago(c.created_at)} · {c.command} <Pill v={c.status} /></li>)}</ul>
        </Card>
      </div>
      {runs.isLoading ? <p className="text-muted-foreground">Loading…</p> : !runs.data?.length ? <Empty>No runs reported yet. They show up once the restock job starts sending reports.</Empty> : (
        <div className="space-y-2">
          {runs.data.map((r) => (
            <Card key={r.id}>
              <button className="flex w-full flex-wrap items-center gap-3 text-left" onClick={() => setOpenId(openId === r.id ? null : r.id)}>
                <Pill v={r.status} /><span className="text-sm">{when(r.scheduled_at ?? r.started_at ?? r.created_at)}</span>
                <span className="text-xs text-muted-foreground">{r.supplier} · {r.target_categories.join(", ") || "—"} · {r.actual_count ?? "?"}/{r.target_count ?? "?"} · {dur(r)}</span>
                {r.error_summary && <span className="text-xs text-destructive">{r.error_summary}</span>}
              </button>
              {openId === r.id && (
                <div className="mt-3 space-y-3 border-t border-border pt-3 text-sm">
                  {r.results ? <pre className="max-h-64 overflow-auto bg-muted p-2 text-xs">{JSON.stringify(r.results, null, 2)}</pre> : <p className="text-muted-foreground">No per-category results reported.</p>}
                  <ul className="space-y-1 text-xs">{events.data?.filter((e) => e.run_id === r.id).map((e) => <li key={e.id}>{when(e.at)} — {e.event}</li>)}</ul>
                  <div className="flex gap-2">
                    {["scheduled", "running"].includes(r.status) && <Button size="sm" variant="outline" onClick={() => act("cancel_run", "Cancel this run", { run: r.external_id })}>Cancel</Button>}
                    {["partial", "failed"].includes(r.status) && <Button size="sm" variant="outline" onClick={() => act("retry_failed", "Retry failed items", { run: r.external_id })}>Retry failed</Button>}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
};
export default Runs;

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ago, Card, csv, Empty, opsCall, PageTitle, Pill, useOpsTable, when } from "@/lib/ops";

const rank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export const Alerts = () => {
  const qc = useQueryClient();
  const [show, setShow] = useState("active");
  const q = useOpsTable("alerts", { order: "last_seen" });
  const rows = (q.data ?? []).filter((a) => show === "all" || (show === "active" ? a.status !== "resolved" : a.status === "resolved")).sort((a, b) => rank[a.severity] - rank[b.severity]);
  const upd = async (id: string, status: string, extra: Record<string, unknown> = {}) => {
    try { await opsCall({ action: "alert_update", id, status, ...extra }); toast.success(`Alert ${status}`); qc.invalidateQueries({ queryKey: ["ops"] }); }
    catch (e) { toast.error((e as Error).message); }
  };
  return (
    <>
      <PageTitle title="Alerts" sub="Resolving needs a note." />
      <div className="mb-4 flex gap-2">{["active", "resolved", "all"].map((v) => <Button key={v} size="sm" variant={show === v ? "default" : "outline"} onClick={() => setShow(v)}>{v}</Button>)}</div>
      {q.isLoading ? <p className="text-muted-foreground">Loading…</p> : rows.length === 0 ? <Empty>No alerts here.</Empty> : (
        <div className="space-y-2">{rows.map((a) => (
          <Card key={a.id}>
            <div className="flex flex-wrap items-start gap-2"><Pill v={a.severity} /><Pill v={a.status} /><p className="min-w-0 flex-1 text-sm">{a.title}</p></div>
            <p className="mt-1 text-xs text-muted-foreground">Source {a.source ?? "—"} · first {when(a.first_seen)} · last {ago(a.last_seen)} · owner {a.owner ?? "—"} {a.related_type ? `· ${a.related_type}` : ""}</p>
            {a.next_action && <p className="mt-1 text-xs">Next: {a.next_action}</p>}
            {a.resolution_note && <p className="mt-1 text-xs text-muted-foreground">Note: {a.resolution_note}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              {a.status === "open" && <Button size="sm" variant="outline" onClick={() => upd(a.id, "acknowledged")}>Acknowledge</Button>}
              {a.status !== "resolved" && <Button size="sm" variant="outline" onClick={() => { const o = prompt("Assign to (cody, gb, muse):", a.owner ?? ""); if (o) upd(a.id, a.status, { owner: o }); }}>Assign</Button>}
              {a.status !== "resolved" ? <Button size="sm" onClick={() => { const n = prompt("Resolution note (required):"); if (n?.trim()) upd(a.id, "resolved", { note: n }); }}>Resolve</Button>
                : <Button size="sm" variant="outline" onClick={() => upd(a.id, "open")}>Reopen</Button>}
            </div>
          </Card>
        ))}</div>
      )}
    </>
  );
};

export const Activity = () => {
  const q = useOpsTable("activity_log", { order: "at", limit: 1000 });
  const [f, setF] = useState({ actor: "", action: "", resource: "", result: "all", from: "" });
  const rows = useMemo(() => (q.data ?? []).filter((r) =>
    (!f.actor || `${r.actor_type} ${r.actor_id}`.toLowerCase().includes(f.actor.toLowerCase())) &&
    (!f.action || r.action.includes(f.action)) && (!f.resource || `${r.resource_type} ${r.resource_id}`.includes(f.resource)) &&
    (f.result === "all" || r.result === f.result) && (!f.from || r.at >= f.from)), [q.data, f]);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <PageTitle title="Activity log" sub="Permanent, append-only record. Export never includes secrets." />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input placeholder="Actor" value={f.actor} onChange={set("actor")} className="h-9 w-32" />
        <Input placeholder="Action" value={f.action} onChange={set("action")} className="h-9 w-36" />
        <Input placeholder="Resource" value={f.resource} onChange={set("resource")} className="h-9 w-36" />
        <select value={f.result} onChange={set("result")} className="h-9 border border-input bg-background px-2 text-sm">{["all", "ok", "error", "rejected"].map((v) => <option key={v}>{v}</option>)}</select>
        <Input type="date" value={f.from} onChange={set("from")} className="h-9 w-40" />
        <Button size="sm" variant="outline" onClick={() => csv(rows.map(({ id, at, actor_type, actor_id, action, resource_type, resource_id, request_id, source, result, error_code, error_message }) => ({ id, at, actor_type, actor_id, action, resource_type, resource_id, request_id, source, result, error_code, error_message })), "botify-activity.csv")}>Export CSV ({rows.length})</Button>
      </div>
      {q.isLoading ? <p className="text-muted-foreground">Loading…</p> : rows.length === 0 ? <Empty>No activity matches.</Empty> : (
        <div className="overflow-x-auto border border-border"><table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted text-left text-xs uppercase tracking-widest text-muted-foreground"><tr>{["Time", "Actor", "Action", "Resource", "Source", "Result"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} className="border-t border-border align-top">
              <td className="whitespace-nowrap px-3 py-2 text-xs">{when(r.at)}</td><td className="px-3 py-2 text-xs">{r.actor_type}:{r.actor_id?.slice(0, 12) ?? "—"}</td>
              <td className="px-3 py-2">{r.action}{r.after != null && <details className="text-xs text-muted-foreground"><summary>details</summary><pre className="whitespace-pre-wrap">{JSON.stringify({ before: r.before, after: r.after }, null, 1)}</pre></details>}</td>
              <td className="max-w-48 truncate px-3 py-2 text-xs">{r.resource_type} {r.resource_id}</td><td className="px-3 py-2 text-xs">{r.source}</td>
              <td className="px-3 py-2"><Pill v={r.result} />{r.error_message && <p className="text-xs text-destructive">{r.error_message}</p>}</td>
            </tr>))}</tbody>
        </table></div>
      )}
    </>
  );
};

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, Empty, opsCall, PageTitle, Pill, useOpsTable, when } from "@/lib/ops";

const LABEL: Record<string, string> = {
  publish_mode: "Product publish mode", purchase_mode: "Purchase approval", duplicate_action: "Duplicate behavior", unsafe_or_branded_action: "Unsafe / branded items",
  pricing_policy: "Pricing policy", restock_schedule: "Restock schedule & rotation", slack_watch: "Slack watch behavior",
};

const PolicyCard = ({ versions, onSaved }: { versions: any[]; onSaved: () => void }) => {
  const cur = versions[0];
  const [edit, setEdit] = useState(false);
  const [txt, setTxt] = useState(JSON.stringify(cur.value, null, 2));
  const save = async () => {
    let v; try { v = JSON.parse(txt); } catch { return toast.error("Not valid JSON"); }
    if (!confirm(`Change "${LABEL[cur.key] ?? cur.key}"?\n\nBefore:\n${JSON.stringify(cur.value)}\n\nAfter:\n${JSON.stringify(v)}\n\nRuns already in progress are not changed.`)) return;
    try { await opsCall({ action: "policy_update", key: cur.key, value: v }); toast.success("Policy updated"); setEdit(false); onSaved(); } catch (e) { toast.error((e as Error).message); }
  };
  return (
    <Card title={LABEL[cur.key] ?? cur.key} action={<span className="text-xs text-muted-foreground">v{cur.version}</span>}>
      {edit ? <Textarea rows={5} value={txt} onChange={(e) => setTxt(e.target.value)} className="font-mono text-xs" />
        : <pre className="overflow-x-auto whitespace-pre-wrap text-sm">{cur.value === null ? "Not set. Cody hasn't recorded this policy yet." : JSON.stringify(cur.value, null, 2)}</pre>}
      <p className="mt-2 text-xs text-muted-foreground">Owner {cur.owner} · scope {cur.scope} · effective {when(cur.effective_at)}</p>
      <div className="mt-3 flex gap-2">{edit ? <><Button size="sm" onClick={save}>Review & save</Button><Button size="sm" variant="ghost" onClick={() => setEdit(false)}>Cancel</Button></> : <Button size="sm" variant="outline" onClick={() => setEdit(true)}>Edit</Button>}</div>
      {versions.length > 1 && <details className="mt-2 text-xs text-muted-foreground"><summary>History</summary>{versions.slice(1).map((v) => <p key={v.id}>v{v.version} · {when(v.effective_at)} · {JSON.stringify(v.value)}</p>)}</details>}
    </Card>
  );
};

export const Policies = () => {
  const qc = useQueryClient();
  const pol = useOpsTable("policies", { order: "version" });
  const pr = useOpsTable("purchase_requests", { order: "created_at" });
  const [desc, setDesc] = useState(""); const [amt, setAmt] = useState("");
  const grouped = useMemo(() => Object.values((pol.data ?? []).reduce((m: Record<string, any[]>, p) => ({ ...m, [p.key]: [...(m[p.key] ?? []), p] }), {})), [pol.data]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["ops"] });
  const decide = async (id: string, decision: string) => {
    if (!confirm(decision === "approved" ? "Approve this one purchase? This only records your approval. Nothing is bought automatically." : "Reject this purchase request?")) return;
    try { await opsCall({ action: "purchase_decide", id, decision }); toast.success("Decision recorded"); refresh(); } catch (e) { toast.error((e as Error).message); }
  };
  const create = async () => {
    try { await opsCall({ action: "purchase_create", description: desc, amount: amt ? Number(amt) : null }); setDesc(""); setAmt(""); toast.success("Request logged"); refresh(); } catch (e) { toast.error((e as Error).message); }
  };
  return (
    <>
      <PageTitle title="Automation & policies" sub="Backend-enforced rules. Every change is versioned and logged." />
      <Card title="Purchase approvals" className="mb-6">
        <p className="mb-3 text-sm text-muted-foreground">No supplier order, inventory buy or paid service runs without Cody approving that exact purchase. Approving here only records your decision.</p>
        {!pr.data?.length ? <Empty>No purchase requests.</Empty> : <ul className="divide-y divide-border">{pr.data.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2 py-2 text-sm"><Pill v={r.status} /><span className="flex-1">{r.description} {r.amount != null && `· $${r.amount}`}</span><span className="text-xs text-muted-foreground">{when(r.created_at)}</span>
            {r.status === "requested" && <><Button size="sm" onClick={() => decide(r.id, "approved")}>Approve</Button><Button size="sm" variant="outline" onClick={() => decide(r.id, "rejected")}>Reject</Button></>}</li>))}</ul>}
        <div className="mt-3 flex flex-wrap gap-2"><Input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Log a purchase request…" className="h-9 max-w-md" /><Input value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="$" inputMode="decimal" className="h-9 w-24" /><Button size="sm" variant="outline" disabled={desc.length < 3} onClick={create}>Request</Button></div>
      </Card>
      {pol.isLoading ? <p className="text-muted-foreground">Loading…</p> : <div className="grid gap-4 lg:grid-cols-2">{grouped.map((v: any) => <PolicyCard key={v[0].key} versions={[...v].sort((a, b) => b.version - a.version)} onSaved={refresh} />)}</div>}
    </>
  );
};

export const Settings = () => (
  <>
    <PageTitle title="Settings" />
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Intake endpoint">
        <p className="text-sm">Outside systems POST to the <code>ops-intake</code> function with these headers:</p>
        <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
          <li><code>x-ops-source</code>: trendspotter, gb, muse, restock, or slackwatch</li>
          <li><code>x-ops-signature</code>: hex HMAC-SHA256 of the raw body, signed with that source's secret</li>
          <li>Body: <code>{"{ kind, idempotency_key, data }"}</code>, where kind is pick, run, heartbeat, slack_status, slack_event, integration_status, or control_ack</li>
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">Secrets are stored securely in the backend and never shown here.</p>
      </Card>
      <Card title="Other admin tools">
        <div className="flex flex-col gap-2 text-sm"><Link to="/admin/listings" className="text-primary">Draft review →</Link><Link to="/admin/products" className="text-primary">Product editor →</Link></div>
      </Card>
    </div>
  </>
);

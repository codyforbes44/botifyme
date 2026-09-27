import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ago, Card, Empty, opsCall, PageTitle, Pill, useOpsTable, when } from "@/lib/ops";
import { cn } from "@/lib/utils";

const VIEWS = ["new", "needs_data", "gb_approved", "ready_to_list", "listing", "active", "rejected", "failed", "archived"];

const PickCard = ({ p, refresh }: { p: any; refresh: () => void }) => {
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState(p.gb_notes ?? "");
  const [price, setPrice] = useState(p.proposed_price?.toString() ?? "");
  const run = async (body: Record<string, unknown>, ok: string) => {
    setBusy(true);
    try { const r = await opsCall({ ...body, id: p.id }); toast.success(r?.failed?.length ? `Checks failed: ${r.failed.join(", ")}` : ok); refresh(); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  const sel = p.supplier_matches.find((m: any) => m.id === p.selected_match_id);
  const margin = sel?.cost != null && p.proposed_price ? (((p.proposed_price - sel.cost) / p.proposed_price) * 100).toFixed(0) : null;

  return (
    <Card>
      <div className="flex flex-col gap-4 md:flex-row">
        {p.image_url ? <img src={p.image_url} alt="" className="h-28 w-28 shrink-0 border border-border object-cover" /> : <div className="grid h-28 w-28 shrink-0 place-items-center border border-dashed border-border text-xs text-muted-foreground">No image</div>}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-xl">{p.product_name}</h3><Pill v={p.status} />{p.score != null && <span className="text-xs text-muted-foreground">score {p.score}</span>}</div>
          <p className="text-sm text-muted-foreground">{p.trend_summary || "No trend summary supplied."}</p>
          <p className="text-xs text-muted-foreground">From {p.source} · observed {when(p.submitted_at)} · owner {p.owner ?? "—"}</p>
          {p.evidence_urls?.length > 0 && <div className="flex flex-wrap gap-2 text-xs">{p.evidence_urls.map((u: string, i: number) => <a key={i} href={u} target="_blank" rel="noreferrer" className="text-highlight underline">Evidence {i + 1}</a>)}</div>}
          <p className="text-xs">GB: <Pill v={p.gb_decision ?? "pending"} /> {p.gb_decided_at && <span className="text-muted-foreground">{ago(p.gb_decided_at)}</span>}</p>
          {p.flags?.length > 0 && <div className="flex flex-wrap gap-1">{p.flags.map((f: string) => <Pill key={f} v="fail" className="normal-case">{/* label */}</Pill>)}<span className="text-xs text-destructive">Failed: {p.flags.join(", ")}</span></div>}
          {p.duplicate_result && <p className="text-xs text-muted-foreground">Duplicate check {ago(p.duplicate_result.checked_at)}: {p.duplicate_result.matches.length ? p.duplicate_result.matches.map((m: any) => m.title).join("; ") : "no match in Shopify"}</p>}
        </div>
      </div>
      <div className="mt-4 grid gap-2 md:grid-cols-2">
        {p.supplier_matches.length === 0 && <Empty>No supplier matches supplied.</Empty>}
        {p.supplier_matches.map((m: any) => (
          <button key={m.id} onClick={() => run({ action: "pick_update", patch: { selected_match_id: m.id } }, "Supplier selected")}
            className={cn("border p-3 text-left text-xs", m.id === p.selected_match_id ? "border-primary" : "border-border hover:border-muted-foreground")}>
            <div className="mb-1 flex justify-between"><b className="uppercase tracking-widest">{m.supplier}</b>{m.id === p.selected_match_id && <span className="text-primary">Selected</span>}</div>
            <p>SKU {m.supplier_product_id ?? "—"} · warehouse {m.warehouse ?? "—"} · stock {m.available_quantity ?? "—"}</p>
            <p>Cost {m.cost != null ? `${m.cost} ${m.currency}` : "—"} · ship {m.shipping_estimate ?? "—"} · {Array.isArray(m.media) ? m.media.length : 0} images</p>
            {m.supplier_url && <a href={m.supplier_url} target="_blank" rel="noreferrer" className="text-highlight underline" onClick={(e) => e.stopPropagation()}>Source</a>}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_180px]">
        <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="GB notes / rationale" />
        <div>
          <Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Retail price" />
          <p className="mt-1 text-xs text-muted-foreground">{margin ? `Est. margin ${margin}% (before shipping)` : "Margin: needs cost + price"}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run({ action: "pick_update", patch: { gb_notes: notes, proposed_price: price ? Number(price) : null } }, "Saved")}>Save</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run({ action: "pick_update", patch: { gb_decision: "approved", gb_notes: notes } }, "Approved")}>GB approve</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run({ action: "pick_update", patch: { gb_decision: "rejected", gb_notes: notes } }, "Rejected")}>Reject</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run({ action: "pick_update", patch: { status: "needs_data", gb_notes: notes } }, "Marked as needing data")}>Request info</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run({ action: "pick_duplicate_check" }, "Duplicate check done")}>Duplicate check</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run({ action: "pick_quality" }, "All checks passed")}>Quality checks</Button>
        <Button size="sm" disabled={busy || ["active", "listing"].includes(p.status)} onClick={() => confirm(`List "${p.product_name}" on Shopify as ACTIVE at $${p.proposed_price ?? "?"}? Quality gates run first.`) && run({ action: "pick_list" }, "Listed and live on Shopify")}>{p.status === "failed" ? "Retry listing" : "Send to listing"}</Button>
        {p.shopify_product_id && <Button size="sm" variant="ghost" asChild><a href={`https://admin.shopify.com/store/shopbotify/products/${p.shopify_product_id.split("/").pop()}`} target="_blank" rel="noreferrer">Open in Shopify</a></Button>}
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => run({ action: "pick_update", patch: { status: "archived" } }, "Archived")}>Archive</Button>
      </div>
    </Card>
  );
};

const Picks = () => {
  const [view, setView] = useState("new");
  const qc = useQueryClient();
  const q = useOpsTable("trend_picks", { select: "*, supplier_matches(*)", order: "submitted_at" });
  const refresh = () => qc.invalidateQueries({ queryKey: ["ops"] });
  const counts = Object.fromEntries(VIEWS.map((v) => [v, q.data?.filter((p) => p.status === v).length ?? 0]));
  const rows = q.data?.filter((p) => p.status === view) ?? [];
  return (
    <>
      <PageTitle title="Picks inbox" sub="Trendspotter → GB → Muse. Picks arrive through the signed intake endpoint. Buying is never done from here." />
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {VIEWS.map((v) => <Button key={v} size="sm" variant={view === v ? "default" : "outline"} onClick={() => setView(v)} className="shrink-0">{v.replace(/_/g, " ")} ({counts[v]})</Button>)}
      </div>
      {q.isLoading ? <p className="text-muted-foreground">Loading…</p> : q.error ? <p className="text-destructive">{(q.error as Error).message}</p> : rows.length === 0 ? <Empty>No picks in this view.</Empty> : <div className="space-y-4">{rows.map((p) => <PickCard key={p.id} p={p} refresh={refresh} />)}</div>}
    </>
  );
};
export default Picks;

import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ago, Empty, opsCall, PageTitle, Pill, useOpsTable, when } from "@/lib/ops";

const Catalog = () => {
  const [sp] = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [status, setStatus] = useState("all");
  const [stock, setStock] = useState("all");
  const [sel, setSel] = useState<any>(null);
  const [note, setNote] = useState("");
  const qc = useQueryClient();
  const cat = useQuery({ queryKey: ["ops", "catalog"], queryFn: () => opsCall({ action: "catalog" }), retry: false });
  const notes = useOpsTable("product_notes");
  const jobs = useOpsTable("listing_jobs");
  const log = useOpsTable("activity_log", { order: "at", limit: 500 });
  const nmap = useMemo(() => Object.fromEntries((notes.data ?? []).map((n) => [n.shopify_product_id, n])), [notes.data]);

  const rows = useMemo(() => (cat.data?.products ?? []).filter((p: any) => {
    const n = nmap[p.id];
    const hay = `${p.title} ${p.id} ${p.variants.nodes.map((v: any) => v.sku).join(" ")} ${n?.supplier_sku ?? ""}`.toLowerCase();
    if (q && !hay.includes(q.toLowerCase())) return false;
    if (status !== "all" && p.status !== status) return false;
    if (stock === "low" && !(p.tracksInventory && p.totalInventory > 0 && p.totalInventory <= 5)) return false;
    if (stock === "out" && !(p.tracksInventory && p.totalInventory <= 0)) return false;
    if (stock === "channel" && p.resourcePublicationsV2.nodes.some((x: any) => x.isPublished)) return false;
    return true;
  }), [cat.data, q, status, stock, nmap]);

  const open = (p: any) => { setSel(p); setNote(nmap[p.id]?.note ?? ""); };
  const save = async () => {
    try { await opsCall({ action: "note_save", shopify_product_id: sel.id, note }); toast.success("Note saved"); qc.invalidateQueries({ queryKey: ["ops", "product_notes"] }); }
    catch (e) { toast.error((e as Error).message); }
  };
  const sel_ = (v: string, set: (s: string) => void, opts: string[][]) => (
    <select value={v} onChange={(e) => set(e.target.value)} className="h-9 border border-input bg-background px-2 text-sm">{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
  );

  return (
    <>
      <PageTitle title="Catalog" sub={cat.data ? `Live from Shopify · fetched ${ago(cat.data.fetched_at)} · ${rows.length} shown` : "Shopify is the source of truth."} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, SKU, product or supplier ID" className="h-9 max-w-sm" />
        {sel_(status, setStatus, [["all", "All statuses"], ["ACTIVE", "Active"], ["DRAFT", "Draft"], ["ARCHIVED", "Archived"]])}
        {sel_(stock, setStock, [["all", "All stock"], ["low", "Low stock"], ["out", "No stock"], ["channel", "Channel error"]])}
        <Button size="sm" variant="outline" onClick={() => cat.refetch()}>Refresh</Button>
      </div>
      {cat.isLoading ? <p className="text-muted-foreground">Loading Shopify catalog…</p> : cat.error ? <p className="text-destructive">Unavailable — {(cat.error as Error).message}</p> : rows.length === 0 ? <Empty>No products match.</Empty> : (
        <div className="overflow-x-auto border border-border">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-widest text-muted-foreground"><tr>{["", "Title", "Status", "Type / tags", "Supplier", "Price", "Stock", "Channels", "Added"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((p: any) => {
                const pubs = p.resourcePublicationsV2.nodes; const n = nmap[p.id];
                return (
                  <tr key={p.id} onClick={() => open(p)} className="cursor-pointer border-t border-border hover:bg-muted/50">
                    <td className="px-3 py-2">{p.featuredMedia?.preview?.image?.url ? <img src={p.featuredMedia.preview.image.url} alt="" className="h-10 w-10 object-cover" /> : <div className="h-10 w-10 bg-muted" />}</td>
                    <td className="max-w-64 truncate px-3 py-2">{p.title}</td>
                    <td className="px-3 py-2"><Pill v={p.status.toLowerCase()} /></td>
                    <td className="max-w-48 truncate px-3 py-2 text-xs text-muted-foreground">{p.productType || "—"} · {p.tags.join(", ")}</td>
                    <td className="px-3 py-2 text-xs">{n?.supplier ?? "—"} {n?.supplier_sku ?? ""}</td>
                    <td className="px-3 py-2 text-xs">{p.priceRangeV2.minVariantPrice.amount}{p.priceRangeV2.maxVariantPrice.amount !== p.priceRangeV2.minVariantPrice.amount ? `–${p.priceRangeV2.maxVariantPrice.amount}` : ""}</td>
                    <td className="px-3 py-2">{p.tracksInventory ? p.totalInventory : <span className="text-xs text-muted-foreground">untracked</span>}</td>
                    <td className="px-3 py-2 text-xs">{pubs.filter((x: any) => x.isPublished).length}/{pubs.length}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{ago(p.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Sheet open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {sel && (<>
            <SheetHeader><SheetTitle className="font-display text-2xl">{sel.title}</SheetTitle></SheetHeader>
            <div className="mt-4 space-y-5 text-sm">
              <div className="flex flex-wrap gap-2"><Pill v={sel.status.toLowerCase()} /><span className="text-muted-foreground">{sel.productType}</span></div>
              <Button size="sm" asChild><a href={`${cat.data.admin_base}${sel.id.split("/").pop()}`} target="_blank" rel="noreferrer">Open in Shopify</a></Button>
              <div><h3 className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Variants & inventory</h3>
                <ul className="divide-y divide-border border border-border">{sel.variants.nodes.map((v: any) => <li key={v.id} className="flex justify-between px-3 py-1.5"><span>{v.title} <span className="text-xs text-muted-foreground">{v.sku}</span></span><span>${v.price} · {v.inventoryQuantity ?? "—"}</span></li>)}</ul></div>
              <div><h3 className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Publishing channels</h3>
                <ul>{sel.resourcePublicationsV2.nodes.map((x: any) => <li key={x.publication.name} className="flex justify-between"><span>{x.publication.name}</span><Pill v={x.isPublished ? "ok" : "fail"} /></li>)}</ul></div>
              <div><h3 className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Source</h3>
                <p>Supplier: {nmap[sel.id]?.supplier ?? "Unknown"} · SKU {nmap[sel.id]?.supplier_sku ?? "—"} · via {nmap[sel.id]?.listing_source ?? "unknown"}</p>
                {jobs.data?.filter((j) => j.shopify_product_id === sel.id).map((j) => <p key={j.id} className="text-xs text-muted-foreground">Listing job <Pill v={j.status} /> attempts {j.attempt_count} · {when(j.completed_at)}</p>)}</div>
              <div><h3 className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Internal notes</h3>
                <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /><Button size="sm" className="mt-2" onClick={save}>Save note</Button></div>
              <div><h3 className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Change history</h3>
                {(log.data ?? []).filter((l) => l.resource_id === sel.id).map((l) => <p key={l.id} className="text-xs">{when(l.at)} — {l.action} by {l.actor_id ?? l.actor_type}</p>)}
                {!(log.data ?? []).some((l) => l.resource_id === sel.id) && <p className="text-xs text-muted-foreground">No dashboard changes recorded.</p>}</div>
            </div>
          </>)}
        </SheetContent>
      </Sheet>
    </>
  );
};
export default Catalog;

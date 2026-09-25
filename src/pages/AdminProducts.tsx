import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Logo from "@/components/Logo";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Product {
  id: string;
  title: string;
  handle: string;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  descriptionHtml: string;
  media: { nodes: { id: string; image?: { url: string; altText: string | null } }[] };
  variants: { nodes: { id: string; price: string; compareAtPrice: string | null }[] };
}

async function call(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("listing-admin", { body });
  if (error) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ctx = (error as any).context;
    const msg = ctx?.json ? (await ctx.json().catch(() => null))?.error : null;
    throw new Error(msg ?? error.message);
  }
  return data;
}

const money = /^\d+(\.\d{1,2})?$/;

const Editor = ({ p, onSaved }: { p: Product; onSaved: () => void }) => {
  const v = p.variants.nodes[0];
  const [title, setTitle] = useState(p.title);
  const [desc, setDesc] = useState(p.descriptionHtml);
  const [price, setPrice] = useState(v?.price ?? "");
  const [compare, setCompare] = useState(v?.compareAtPrice ?? "");
  const [removed, setRemoved] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const images = p.media.nodes.filter((m) => m.image && !removed.includes(m.id));

  const addUrl = () => {
    try {
      new URL(newUrl);
      setAdded([...added, newUrl.trim()]);
      setNewUrl("");
    } catch {
      toast.error("Paste a full image link starting with https://");
    }
  };

  const save = async (publish: boolean) => {
    if (!title.trim()) return toast.error("Title is required");
    if (!money.test(price)) return toast.error("Price must be a number like 19.99");
    if (compare && !money.test(compare)) return toast.error("Compare-at price must be a number");
    setBusy(true);
    try {
      await call({
        action: "update", id: p.id, title: title.trim(), descriptionHtml: desc, price,
        compareAtPrice: compare || null, removeMediaIds: removed, addImageUrls: added,
      });
      if (publish) await call({ action: "publish", id: p.id });
      toast.success(publish ? "Saved and published — it's live" : "Saved");
      setRemoved([]); setAdded([]);
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="border border-border bg-surface p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <span className={`text-xs border px-2 py-1 ${p.status === "ACTIVE" ? "border-primary text-primary" : "border-highlight text-highlight"}`}>
          {p.status === "ACTIVE" ? "Live" : p.status === "DRAFT" ? "Draft" : "Archived"}
        </span>
        <span className="text-xs text-muted-foreground">/product/{p.handle}</span>
      </div>
      <label className="block space-y-1">
        <span className="text-sm font-medium">Title</span>
        <Input value={title} maxLength={255} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium">Description (HTML allowed)</span>
        <Textarea rows={6} value={desc} onChange={(e) => setDesc(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Price ($)</span>
          <Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Was price ($, optional)</span>
          <Input inputMode="decimal" value={compare} onChange={(e) => setCompare(e.target.value)} />
        </label>
      </div>
      <div className="space-y-2">
        <span className="text-sm font-medium">Images ({images.length + added.length})</span>
        <div className="flex flex-wrap gap-2">
          {images.map((m) => (
            <div key={m.id} className="relative">
              <img src={m.image!.url} alt={m.image!.altText ?? ""} className="w-24 h-24 object-cover border border-border" />
              <button aria-label="Remove image" onClick={() => setRemoved([...removed, m.id])}
                className="absolute top-1 right-1 bg-background/80 p-0.5"><X className="w-3 h-3" /></button>
            </div>
          ))}
          {added.map((u, i) => (
            <div key={u + i} className="relative">
              <img src={u} alt="" className="w-24 h-24 object-cover border border-primary" />
              <button aria-label="Remove image" onClick={() => setAdded(added.filter((_, j) => j !== i))}
                className="absolute top-1 right-1 bg-background/80 p-0.5"><X className="w-3 h-3" /></button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input placeholder="Paste image link (https://…)" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
          <Button variant="outline" onClick={addUrl} disabled={!newUrl}>Add</Button>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" disabled={busy} onClick={() => save(false)}>Save</Button>
        <Button disabled={busy} onClick={() => save(true)}>{p.status === "ACTIVE" ? "Save & keep live" : "Save & publish"}</Button>
      </div>
    </article>
  );
};

const AdminProducts = () => {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => (data.session ? setReady(true) : nav("/auth")));
  }, [nav]);

  const q = useQuery({
    queryKey: ["admin-products"],
    enabled: ready,
    queryFn: async () => (await call({ action: "list_all" })).products as Product[],
    retry: false,
  });

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <Logo />
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" asChild><Link to="/admin/listings">Draft review</Link></Button>
          <Button variant="outline" size="sm" onClick={() => supabase.auth.signOut().then(() => nav("/auth"))}>Sign out</Button>
        </div>
      </header>
      <section className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Product listings</h1>
          <p className="text-muted-foreground">Edit any product, then save or publish it to the store.</p>
        </div>
        {q.isLoading && <p className="text-muted-foreground">Loading products…</p>}
        {q.error && <p className="text-destructive">{(q.error as Error).message}</p>}
        {q.data?.length === 0 && <p className="text-muted-foreground border border-border p-8 text-center">No products yet.</p>}
        {q.data?.map((p) => (
          <Editor key={p.id} p={p} onSaved={() => qc.invalidateQueries({ queryKey: ["admin-products"] })} />
        ))}
      </section>
    </main>
  );
};

export default AdminProducts;

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";
import { toast } from "sonner";

interface Draft {
  id: string;
  title: string;
  handle: string;
  productType: string;
  tags: string[];
  descriptionHtml: string;
  seo: { title: string | null; description: string | null };
  media: { nodes: { image?: { url: string; altText: string | null } }[] };
  variants: {
    nodes: {
      price: string;
      compareAtPrice: string | null;
      sku: string | null;
      inventoryQuantity: number | null;
      inventoryItem: { measurement: { weight: { value: number; unit: string } | null } };
    }[];
  };
  collections: { nodes: { handle: string }[] };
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

function checks(d: Draft) {
  const v = d.variants.nodes[0];
  const images = d.media.nodes.filter((m) => m.image).length;
  return [
    { ok: images >= 4, label: `${images}/4 images` },
    { ok: !!v?.sku, label: "SKU" },
    { ok: !!v?.inventoryItem.measurement.weight?.value, label: "Shipping weight" },
    { ok: !v?.compareAtPrice || Number(v.compareAtPrice) > Number(v.price), label: "Compare-at above price" },
    { ok: d.collections.nodes.some((c) => c.handle === "trending-now"), label: "Trending Now" },
    { ok: !!d.seo.title && !!d.seo.description, label: "SEO title + meta" },
  ];
}

const AdminListings = () => {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [ready, setReady] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => (data.session ? setReady(true) : nav("/auth")));
  }, [nav]);

  const q = useQuery({
    queryKey: ["drafts"],
    enabled: ready,
    queryFn: async () => (await call({ action: "list" })).drafts as Draft[],
    retry: false,
  });

  const act = async (action: "publish" | "reject", d: Draft) => {
    if (action === "reject" && !confirm(`Delete draft "${d.title}" from Shopify?`)) return;
    setBusyId(d.id);
    try {
      await call({ action, id: d.id });
      toast.success(action === "publish" ? "Published — it's live on the store" : "Draft deleted");
      qc.invalidateQueries({ queryKey: ["drafts"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <Logo />
        <div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => nav("/admin/products")}>All products</Button><Button variant="outline" size="sm" onClick={() => supabase.auth.signOut().then(() => nav("/auth"))}>Sign out</Button></div>
      </header>
      <section className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Draft listings</h1>
          <p className="text-muted-foreground">New scouted products land here as drafts. Publish to put them live.</p>
        </div>

        {q.isLoading && <p className="text-muted-foreground">Loading drafts…</p>}
        {q.error && <p className="text-destructive">{(q.error as Error).message}</p>}
        {q.data?.length === 0 && <p className="text-muted-foreground border border-border p-8 text-center">No drafts waiting.</p>}

        {q.data?.map((d) => {
          const v = d.variants.nodes[0];
          const c = checks(d);
          const allOk = c.every((x) => x.ok);
          return (
            <article key={d.id} className="border border-border bg-surface p-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                {d.media.nodes.filter((m) => m.image).map((m, i) => (
                  <img key={i} src={m.image!.url} alt={m.image!.altText ?? ""} className="w-24 h-24 object-cover border border-border" />
                ))}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">{d.title}</h2>
                <p className="text-sm text-muted-foreground">/product/{d.handle} · {d.productType || "no type"} · {d.tags.join(", ")}</p>
                <p className="mt-2">
                  <span className="font-bold text-primary">${v?.price}</span>
                  {v?.compareAtPrice && <span className="ml-2 line-through text-muted-foreground">${v.compareAtPrice}</span>}
                  <span className="ml-4 text-sm text-muted-foreground">SKU {v?.sku ?? "—"} · stock {v?.inventoryQuantity ?? 0}</span>
                </p>
              </div>
              <div className="text-sm space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_h3]:font-bold" dangerouslySetInnerHTML={{ __html: d.descriptionHtml }} />
              <ul className="flex flex-wrap gap-2 text-xs">
                {c.map((x) => (
                  <li key={x.label} className={`border px-2 py-1 ${x.ok ? "border-primary text-primary" : "border-destructive text-destructive"}`}>
                    {x.ok ? "✓" : "✗"} {x.label}
                  </li>
                ))}
              </ul>
              <div className="flex gap-3">
                <Button disabled={!allOk || busyId === d.id} onClick={() => act("publish", d)}>Approve & publish</Button>
                <Button variant="outline" disabled={busyId === d.id} onClick={() => act("reject", d)}>Reject</Button>
              </div>
              {!allOk && <p className="text-xs text-muted-foreground">Fix the red items in Shopify before publishing.</p>}
            </article>
          );
        })}
      </section>
    </main>
  );
};

export default AdminListings;

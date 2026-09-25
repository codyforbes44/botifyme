// Admin-only: list draft listings, publish or reject them.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { adminGql, publishEverywhere } from "../_shared/shopify-admin.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("list_all") }),
  z.object({
    action: z.literal("update"),
    id: z.string().startsWith("gid://shopify/Product/"),
    title: z.string().trim().min(1).max(255),
    descriptionHtml: z.string().max(20000),
    price: z.string().regex(/^\d+(\.\d{1,2})?$/),
    compareAtPrice: z.string().regex(/^\d+(\.\d{1,2})?$/).nullable(),
    removeMediaIds: z.array(z.string()).max(50),
    addImageUrls: z.array(z.string().url()).max(20),
  }),
  z.object({ action: z.literal("publish"), id: z.string().startsWith("gid://shopify/Product/") }),
  z.object({ action: z.literal("reject"), id: z.string().startsWith("gid://shopify/Product/") }),
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sign in required" }, 401);
  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: claims, error: authErr } = await userClient.auth.getClaims(auth.slice(7));
  if (authErr || !claims?.claims?.sub) return json({ error: "Sign in required" }, 401);
  const { data: isAdmin } = await userClient.rpc("has_role", { _user_id: claims.claims.sub, _role: "admin" });
  if (!isAdmin) return json({ error: "Admins only" }, 403);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const b = parsed.data;

  try {
    if (b.action === "list") {
      const d = await adminGql(`{ products(first: 50, query: "status:draft", sortKey: CREATED_AT, reverse: true) { nodes {
        id title handle status productType tags createdAt descriptionHtml
        seo { title description }
        media(first: 12) { nodes { ... on MediaImage { image { url altText } } } }
        variants(first: 1) { nodes { price compareAtPrice sku inventoryQuantity
          inventoryItem { measurement { weight { value unit } } } } }
        collections(first: 5) { nodes { handle } }
      } } }`);
      return json({ drafts: d.products.nodes });
    }
    if (b.action === "list_all") {
      const d = await adminGql(`{ products(first: 100, sortKey: UPDATED_AT, reverse: true) { nodes {
        id title handle status descriptionHtml
        media(first: 20) { nodes { id ... on MediaImage { image { url altText } } } }
        variants(first: 1) { nodes { id price compareAtPrice } }
      } } }`);
      return json({ products: d.products.nodes });
    }
    if (b.action === "update") {
      const r = await adminGql(
        `mutation($p: ProductUpdateInput!, $m: [CreateMediaInput!]){ productUpdate(product:$p, media:$m){ userErrors{ message } } }`,
        { p: { id: b.id, title: b.title, descriptionHtml: b.descriptionHtml },
          m: b.addImageUrls.map((u) => ({ originalSource: u, mediaContentType: "IMAGE" })) },
      );
      if (r.productUpdate.userErrors.length) return json({ error: r.productUpdate.userErrors[0].message }, 422);
      if (b.removeMediaIds.length) {
        const d = await adminGql(
          `mutation($id:ID!,$m:[ID!]!){ productDeleteMedia(productId:$id, mediaIds:$m){ mediaUserErrors{ message } } }`,
          { id: b.id, m: b.removeMediaIds },
        );
        if (d.productDeleteMedia.mediaUserErrors.length) return json({ error: d.productDeleteMedia.mediaUserErrors[0].message }, 422);
      }
      const v = await adminGql(`query($id:ID!){ product(id:$id){ variants(first:1){ nodes{ id } } } }`, { id: b.id });
      const vid = v.product.variants.nodes[0]?.id;
      if (vid) {
        const pr = await adminGql(
          `mutation($id:ID!,$v:[ProductVariantsBulkInput!]!){ productVariantsBulkUpdate(productId:$id, variants:$v){ userErrors{ message } } }`,
          { id: b.id, v: [{ id: vid, price: b.price, compareAtPrice: b.compareAtPrice }] },
        );
        if (pr.productVariantsBulkUpdate.userErrors.length) return json({ error: pr.productVariantsBulkUpdate.userErrors[0].message }, 422);
      }
      return json({ ok: true });
    }
    if (b.action === "publish") {
      const r = await adminGql(
        `mutation($p: ProductUpdateInput!){ productUpdate(product:$p){ product{ id handle status } userErrors{ message } } }`,
        { p: { id: b.id, status: "ACTIVE" } },
      );
      if (r.productUpdate.userErrors.length) return json({ error: r.productUpdate.userErrors[0].message }, 422);
      await publishEverywhere(b.id);
      return json({ ok: true, product: r.productUpdate.product });
    }
    const r = await adminGql(
      `mutation($i: ProductDeleteInput!){ productDelete(input:$i){ deletedProductId userErrors{ message } } }`,
      { i: { id: b.id } },
    );
    if (r.productDelete.userErrors.length) return json({ error: r.productDelete.userErrors[0].message }, 422);
    return json({ ok: true });
  } catch (e) {
    console.error("listing-admin failed", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

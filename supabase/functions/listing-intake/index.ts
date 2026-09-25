// Receives a scouted product (JSON from Make) and creates it in Shopify as a DRAFT.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { timingSafeEqual } from "node:crypto";
import { adminGql, ensureTrendingCollection } from "../_shared/shopify-admin.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const money = z.union([z.string(), z.number()]).transform((v) => Number(v).toFixed(2));

const Listing = z.object({
  name: z.string().trim().min(2).max(120),
  key_benefit: z.string().trim().min(2).max(80),
  handle: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase-with-dashes").max(80).optional(),
  hook: z.string().trim().min(5).max(200),
  benefits: z.array(z.string().trim().min(2).max(160)).length(3),
  specs: z.array(z.string().trim().min(1).max(160)).min(1).max(15),
  in_box: z.array(z.string().trim().min(1).max(160)).min(1).max(15),
  price: money,
  compare_at_price: money.optional(),
  sku: z.string().trim().min(1).max(64),
  weight_grams: z.number().positive().max(100000),
  inventory: z.number().int().min(0).max(100000),
  product_type: z.string().trim().max(60).optional(),
  vendor: z.string().trim().max(60).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  images: z
    .array(z.object({ url: z.string().url(), alt: z.string().max(200).optional() }))
    .min(4, "at least 4 images: hero, lifestyle, scale, detail")
    .max(12),
  seo_title: z.string().trim().max(70).optional(),
  seo_description: z.string().trim().max(320).optional(),
});

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

function authorized(req: Request) {
  const expected = Deno.env.get("LISTING_INTAKE_SECRET");
  const got = req.headers.get("x-intake-secret") ?? "";
  if (!expected) return false;
  const a = new TextEncoder().encode(expected);
  const b = new TextEncoder().encode(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (!authorized(req)) return json({ error: "Unauthorized" }, 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Body must be JSON" }, 400);
  }
  const parsed = Listing.safeParse(body);
  if (!parsed.success) return json({ error: "Invalid listing", details: parsed.error.flatten().fieldErrors }, 400);
  const l = parsed.data;

  if (l.compare_at_price && Number(l.compare_at_price) <= Number(l.price)) {
    return json({ error: "compare_at_price must be higher than price" }, 400);
  }

  try {
    const title = `${l.name} — ${l.key_benefit}`;
    const handle = l.handle ?? slug(l.name);
    const descriptionHtml =
      `<p>${esc(l.hook)}</p><ul>${l.benefits.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` +
      `<h3>Specs</h3><ul>${l.specs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` +
      `<h3>What's in the box</h3><ul>${l.in_box.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;

    const [collectionId, loc] = await Promise.all([
      ensureTrendingCollection(),
      adminGql(`{ locations(first:1){ nodes{ id } } }`),
    ]);
    const locationId = loc.locations.nodes[0]?.id;

    const input = {
      title,
      handle,
      status: "DRAFT",
      descriptionHtml,
      productType: l.product_type ?? "",
      vendor: l.vendor ?? "BOTIFY",
      tags: Array.from(new Set([...l.tags, "trending", "scout"])),
      collections: [collectionId],
      seo: { title: l.seo_title ?? title.slice(0, 70), description: l.seo_description ?? l.hook.slice(0, 320) },
      metafields: [
        { namespace: "custom", key: "hook", type: "single_line_text_field", value: l.hook },
        { namespace: "custom", key: "benefits", type: "multi_line_text_field", value: l.benefits.join("\n") },
        { namespace: "custom", key: "specs", type: "multi_line_text_field", value: l.specs.join("\n") },
        { namespace: "custom", key: "in_box", type: "multi_line_text_field", value: l.in_box.join("\n") },
      ],
      files: l.images.map((img, i) => ({
        originalSource: img.url,
        contentType: "IMAGE",
        alt: img.alt ?? `${l.name} ${["hero", "in use", "scale", "detail"][i] ?? "photo"}`,
      })),
      productOptions: [{ name: "Title", values: [{ name: "Default Title" }] }],
      variants: [
        {
          optionValues: [{ optionName: "Title", name: "Default Title" }],
          price: l.price,
          compareAtPrice: l.compare_at_price ?? null,
          inventoryPolicy: "DENY",
          inventoryItem: {
            sku: l.sku,
            tracked: true,
            requiresShipping: true,
            measurement: { weight: { value: l.weight_grams, unit: "GRAMS" } },
          },
          ...(locationId
            ? { inventoryQuantities: [{ locationId, name: "available", quantity: l.inventory }] }
            : {}),
        },
      ],
    };

    const r = await adminGql(
      `mutation($input: ProductSetInput!){ productSet(input:$input, synchronous:true){
        product{ id handle status } userErrors{ field message code } } }`,
      { input },
    );
    const errs = r.productSet.userErrors;
    if (errs.length) return json({ error: "Shopify rejected the listing", details: errs }, 422);
    return json({ ok: true, status: "draft", product: r.productSet.product });
  } catch (e) {
    console.error("listing-intake failed", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

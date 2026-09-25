import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { createResponsesCall } from "../_shared/responses.ts";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1";
const MODEL = "openai/gpt-6-astra";
const SHOP_URL =
  "https://remix-of-jewelry-store-website-template-lq9p3-qgbdrzew.myshopify.com/api/2025-07/graphql.json";
// Public Storefront token (read-only, safe to embed)
const STOREFRONT_TOKEN = "7189327dff95188a8c487e751419399f";

const BodySchema = z.object({ query: z.string().trim().min(3).max(500) });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

interface CatalogItem {
  handle: string;
  title: string;
  type: string;
  tags: string[];
  price: string;
  description: string;
}

async function loadCatalog(): Promise<CatalogItem[]> {
  const res = await fetch(SHOP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN },
    body: JSON.stringify({
      query: `{ products(first: 100) { edges { node {
        handle title productType tags description
        priceRange { minVariantPrice { amount currencyCode } }
      } } } }`,
    }),
  });
  if (!res.ok) throw new Error(`Catalog request failed [${res.status}]: ${await res.text()}`);
  const data = await res.json();
  if (data.errors) throw new Error(`Catalog error: ${JSON.stringify(data.errors)}`);
  // deno-lint-ignore no-explicit-any
  return data.data.products.edges.map(({ node: n }: any) => ({
    handle: n.handle,
    title: n.title,
    type: n.productType,
    tags: n.tags,
    price: `${n.priceRange.minVariantPrice.amount} ${n.priceRange.minVariantPrice.currencyCode}`,
    description: (n.description ?? "").slice(0, 300),
  }));
}

function extractJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let parsedBody;
  try {
    parsedBody = BodySchema.safeParse(await req.json());
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  if (!parsedBody.success) return json({ error: "Please describe what you're looking for (3–500 characters)." }, 400);
  const { query } = parsedBody.data;

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return json({ error: "AI is not configured." }, 500);

  try {
    const catalog = await loadCatalog();
    if (catalog.length === 0) {
      return json({ summary: "Our collection is being prepared — check back soon.", picks: [] });
    }

    const { result } = createResponsesCall(req, { baseURL: GATEWAY_URL, apiKey, model: MODEL }, [
      {
        role: "system",
        content:
          "You are LINEA's jewelry stylist. Recommend only products from the provided catalog that genuinely match the shopper's request. " +
          "Never invent products. Pick at most 4. If nothing fits, return an empty picks array and say so kindly. " +
          'Reply with ONLY a JSON object: {"summary": string (1-2 sentences), "picks": [{"handle": string, "reason": string (max 20 words)}]}.',
      },
      {
        role: "user",
        content: `Catalog:\n${JSON.stringify(catalog)}\n\nShopper request: ${query}`,
      },
    ]);

    const text = await result.text;
    const parsed = extractJson(text);
    if (!parsed) return json({ error: "The stylist couldn't form a recommendation. Please try rephrasing." }, 502);

    const valid = new Set(catalog.map((c) => c.handle));
    const picks = (Array.isArray(parsed.picks) ? parsed.picks : [])
      .filter((p: { handle?: unknown }) => typeof p?.handle === "string" && valid.has(p.handle))
      .slice(0, 4)
      .map((p: { handle: string; reason?: unknown }) => ({
        handle: p.handle,
        reason: typeof p.reason === "string" ? p.reason : "",
      }));

    return json({ summary: typeof parsed.summary === "string" ? parsed.summary : "", picks });
  } catch (err) {
    // deno-lint-ignore no-explicit-any
    const e = err as any;
    const status = e?.statusCode ?? e?.status;
    console.error("recommend-products failed:", status, e?.responseBody ?? e?.message ?? e);
    if (status === 429) return json({ error: "Our stylist is busy right now. Please try again in a moment." }, 429);
    if (status === 402 || status === 403)
      return json({ error: "Recommendations are temporarily unavailable." }, status);
    return json({ error: "Something went wrong finding recommendations." }, 500);
  }
});

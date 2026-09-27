// Server-only Shopify Admin API helper (uses SHOPIFY_ACCESS_TOKEN secret).
export const SHOP_DOMAIN = "shopbotify.myshopify.com";
const ADMIN_URL = `https://${SHOP_DOMAIN}/admin/api/2025-07/graphql.json`;

// deno-lint-ignore no-explicit-any
export async function adminGql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  // Prefer the owner-issued Admin API token (SHOPIFY_ADMIN_API_TOKEN); fall back to the
  // connector-managed SHOPIFY_ACCESS_TOKEN.
  const token = Deno.env.get("SHOPIFY_ADMIN_API_TOKEN") ?? Deno.env.get("SHOPIFY_ACCESS_TOKEN");
  if (!token) throw new Error("SHOPIFY_ADMIN_API_TOKEN / SHOPIFY_ACCESS_TOKEN is not configured");
  const res = await fetch(ADMIN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Shopify Admin ${res.status}: ${text.slice(0, 500)}`);
  const data = JSON.parse(text);
  if (data.errors) throw new Error(`Shopify Admin error: ${JSON.stringify(data.errors).slice(0, 500)}`);
  return data.data as T;
}

// Storefront API fallback — works without the Admin token (public catalog data only).
const SF_URL = `https://${SHOP_DOMAIN}/api/2025-07/graphql.json`;

// deno-lint-ignore no-explicit-any
export async function storefrontGql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  // Public, read-only storefront token (same one the shop pages use).
  const token = "09a72e922c5a2f7e6e6527f4d4d52c70";
  const res = await fetch(SF_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Shopify Storefront ${res.status}: ${text.slice(0, 300)}`);
  const data = JSON.parse(text);
  if (data.errors) throw new Error(`Shopify Storefront error: ${JSON.stringify(data.errors).slice(0, 300)}`);
  return data.data as T;
}

export interface SfProduct { createdAt: string; tags: string[]; variants: { nodes: { quantityAvailable: number | null }[] } }

export async function storefrontProducts(maxPages = 10): Promise<SfProduct[]> {
  const out: SfProduct[] = [];
  let cursor: string | null = null;
  for (let i = 0; i < maxPages; i++) {
    const d = await storefrontGql(
      `query($c:String){ products(first:250, after:$c){ nodes{ createdAt tags variants(first:100){ nodes{ quantityAvailable } } } pageInfo{ hasNextPage endCursor } } }`,
      { c: cursor },
    );
    out.push(...d.products.nodes);
    if (!d.products.pageInfo.hasNextPage) break;
    cursor = d.products.pageInfo.endCursor;
  }
  return out;
}

export const TRENDING_HANDLE = "trending-now";

export async function ensureTrendingCollection(): Promise<string> {
  const found = await adminGql(`query($q:String!){ collections(first:1, query:$q){ nodes{ id handle } } }`, {
    q: `handle:${TRENDING_HANDLE}`,
  });
  const hit = found.collections.nodes.find((c: { handle: string }) => c.handle === TRENDING_HANDLE);
  if (hit) return hit.id;
  const created = await adminGql(
    `mutation($input: CollectionInput!){ collectionCreate(input:$input){ collection{ id } userErrors{ field message } } }`,
    { input: { title: "Trending Now", handle: TRENDING_HANDLE } },
  );
  const errs = created.collectionCreate.userErrors;
  if (errs.length) throw new Error(`Collection create failed: ${JSON.stringify(errs)}`);
  const id = created.collectionCreate.collection.id;
  await publishEverywhere(id);
  return id;
}

export async function publishEverywhere(id: string) {
  const pubs = await adminGql(`{ publications(first: 20) { nodes { id name } } }`);
  const input = pubs.publications.nodes.map((p: { id: string }) => ({ publicationId: p.id }));
  if (!input.length) return;
  const r = await adminGql(
    `mutation($id:ID!, $input:[PublicationInput!]!){ publishablePublish(id:$id, input:$input){ userErrors{ field message } } }`,
    { id, input },
  );
  const errs = r.publishablePublish.userErrors;
  if (errs.length) throw new Error(`Publish failed: ${JSON.stringify(errs)}`);
}

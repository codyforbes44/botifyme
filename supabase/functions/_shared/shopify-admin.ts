// Server-only Shopify Admin API helper (uses SHOPIFY_ACCESS_TOKEN secret).
export const SHOP_DOMAIN = "remix-of-jewelry-store-website-template-lq9p3-qgbdrzew.myshopify.com";
const ADMIN_URL = `https://${SHOP_DOMAIN}/admin/api/2025-07/graphql.json`;

// deno-lint-ignore no-explicit-any
export async function adminGql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const token = Deno.env.get("SHOPIFY_ACCESS_TOKEN");
  if (!token) throw new Error("SHOPIFY_ACCESS_TOKEN is not configured");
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

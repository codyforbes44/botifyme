import { storefrontApiRequest } from "@/lib/shopify";
import { PRODUCT_FIELDS, mapProduct, type Product } from "@/lib/products";

export interface NavCollection {
  handle: string;
  title: string;
}

// Header categories come straight from Shopify collections; empty collections are hidden.
export async function fetchNavCollections(): Promise<NavCollection[]> {
  const data = await storefrontApiRequest(
    `{ collections(first: 50, sortKey: TITLE) { edges { node { handle title products(first: 1) { edges { node { id } } } } } } }`,
  );
  type N = { handle: string; title: string; products: { edges: unknown[] } };
  const nodes: N[] = (data?.data?.collections?.edges ?? []).map((e: { node: N }) => e.node);
  return nodes
    .filter((n) => n.products.edges.length > 0)
    .map((n) => ({ handle: n.handle, title: n.title === "Home page" ? "Featured" : n.title }));
}

export async function fetchCollection(handle: string): Promise<{ title: string; products: Product[] } | null> {
  const data = await storefrontApiRequest(
    `query($handle: String!) { collection(handle: $handle) { title products(first: 50) { edges { node { ${PRODUCT_FIELDS} } } } } }`,
    { handle },
  );
  const c = data?.data?.collection;
  if (!c) return null;
  return { title: c.title, products: c.products.edges.map((e: { node: unknown }) => mapProduct(e.node)) };
}

export async function searchProducts(term: string): Promise<Product[]> {
  const data = await storefrontApiRequest(
    `query($q: String!) { products(first: 48, query: $q, sortKey: RELEVANCE) { edges { node { ${PRODUCT_FIELDS} } } } }`,
    { q: term },
  );
  return (data?.data?.products?.edges ?? []).map((e: { node: unknown }) => mapProduct(e.node));
}

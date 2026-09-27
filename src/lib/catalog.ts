import { storefrontApiRequest } from "@/lib/shopify";
import { fetchProductByHandle, type Product } from "@/lib/products";

export interface NavCollection {
  handle: string;
  title: string;
}

// Header categories come straight from Shopify collections; empty collections are hidden.
export async function fetchNavCollections(): Promise<NavCollection[]> {
  const data = await storefrontApiRequest(
    `{ collections(first: 50, sortKey: TITLE) { edges { node { handle title products(first: 1) { edges { node { id } } } } } } }`,
  );
  const edges = data?.data?.collections?.edges ?? [];
  return edges
    .map((e: { node: { handle: string; title: string; products: { edges: unknown[] } } }) => e.node)
    .filter((n: { products: { edges: unknown[] } }) => n.products.edges.length > 0)
    .map((n: NavCollection) => ({ handle: n.handle, title: n.title === "Home page" ? "Featured" : n.title }));
}

export async function fetchCollection(handle: string): Promise<{ title: string; products: Product[] } | null> {
  const data = await storefrontApiRequest(
    `query($handle: String!) { collection(handle: $handle) { title products(first: 50) { edges { node { handle } } } } }`,
    { handle },
  );
  const c = data?.data?.collection;
  if (!c) return null;
  const handles: string[] = c.products.edges.map((e: { node: { handle: string } }) => e.node.handle);
  const products = (await Promise.all(handles.map((h) => fetchProductByHandle(h)))).filter(Boolean) as Product[];
  return { title: c.title, products };
}

export async function searchProducts(term: string): Promise<Product[]> {
  const data = await storefrontApiRequest(
    `query($q: String!) { products(first: 48, query: $q, sortKey: RELEVANCE) { edges { node { handle } } } }`,
    { q: term },
  );
  const handles: string[] = (data?.data?.products?.edges ?? []).map((e: { node: { handle: string } }) => e.node.handle);
  return (await Promise.all(handles.map((h) => fetchProductByHandle(h)))).filter(Boolean) as Product[];
}

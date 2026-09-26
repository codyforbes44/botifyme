import { storefrontApiRequest } from "./shopify";
import { FASHION_TYPES, getDepartment } from "./departments";

export interface Money {
  amount: string;
  currencyCode: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  sku: string | null;
  price: Money;
  compareAtPrice: Money | null;
  availableForSale: boolean;
  quantityAvailable: number | null;
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface Product {
  id: string;
  handle: string;
  name: string;
  description: string;
  descriptionHtml: string;
  productType: string;
  tags: string[];
  images: Array<{ url: string; altText: string | null }>;
  price: Money;
  compareAtPrice: Money | null;
  variants: ProductVariant[];
  options: Array<{ name: string; values: string[] }>;
  seo: { title: string | null; description: string | null };
  // Listing template fields (Shopify metafields, namespace "custom")
  hook: string | null;
  benefits: string[];
  specs: string[];
  inBox: string[];
  is_new: boolean;
}

export type SortOption = "featured" | "price-low" | "price-high" | "newest" | "name";

const PRODUCT_FIELDS = `
  id title handle description descriptionHtml productType tags
  seo { title description }
  priceRange { minVariantPrice { amount currencyCode } }
  compareAtPriceRange { minVariantPrice { amount currencyCode } }
  images(first: 10) { edges { node { url altText } } }
  options { name values }
  variants(first: 20) { edges { node {
    id title sku availableForSale quantityAvailable
    price { amount currencyCode }
    compareAtPrice { amount currencyCode }
    selectedOptions { name value }
  } } }
  metafields(identifiers: [
    {namespace: "custom", key: "hook"},
    {namespace: "custom", key: "benefits"},
    {namespace: "custom", key: "specs"},
    {namespace: "custom", key: "in_box"}
  ]) { key value }
`;

function lines(v?: string | null): string[] {
  if (!v) return [];
  try {
    const parsed = JSON.parse(v);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {
    /* plain text */
  }
  return v.split("\n").map((s) => s.trim()).filter(Boolean);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProduct(n: any): Product {
  const meta: Record<string, string> = {};
  (n.metafields ?? []).forEach((m: { key: string; value: string } | null) => {
    if (m) meta[m.key] = m.value;
  });
  const variants: ProductVariant[] = n.variants.edges.map((e: { node: ProductVariant }) => e.node);
  const first = variants[0];
  const compare = first?.compareAtPrice ?? null;
  const price = first?.price ?? n.priceRange.minVariantPrice;
  return {
    id: n.id,
    handle: n.handle,
    name: n.title,
    description: n.description,
    descriptionHtml: n.descriptionHtml,
    productType: n.productType,
    tags: n.tags ?? [],
    images: n.images.edges.map((e: { node: { url: string; altText: string | null } }) => e.node),
    price,
    compareAtPrice:
      compare && parseFloat(compare.amount) > parseFloat(price.amount) ? compare : null,
    variants,
    options: n.options,
    seo: n.seo ?? { title: null, description: null },
    hook: meta.hook ?? null,
    benefits: lines(meta.benefits),
    specs: lines(meta.specs),
    inBox: lines(meta.in_box),
    is_new: (n.tags ?? []).map((t: string) => t.toLowerCase()).includes("new"),
  };
}

function sortArgs(sort?: SortOption) {
  switch (sort) {
    case "price-low": return { sortKey: "PRICE", reverse: false };
    case "price-high": return { sortKey: "PRICE", reverse: true };
    case "newest": return { sortKey: "CREATED_AT", reverse: true };
    case "name": return { sortKey: "TITLE", reverse: false };
    default: return { sortKey: "BEST_SELLING", reverse: false };
  }
}

function collectionSortArgs(sort?: SortOption) {
  if (!sort || sort === "featured") return { sortKey: "MANUAL", reverse: false };
  if (sort === "newest") return { sortKey: "CREATED", reverse: true };
  return sortArgs(sort);
}

export const TRENDING_HANDLE = "trending-now";

interface FetchProductsOptions {
  categorySlug?: string;
  sort?: SortOption;
  limit?: number;
}

// Only published products are returned by the Storefront API, so drafts stay hidden.
export async function fetchProducts(opts: FetchProductsOptions = {}): Promise<Product[]> {
  const { categorySlug, sort, limit = 50 } = opts;

  if (categorySlug === TRENDING_HANDLE) {
    const { sortKey, reverse } = collectionSortArgs(sort);
    const data = await storefrontApiRequest(
      `query($handle: String!, $first: Int!, $sortKey: ProductCollectionSortKeys, $reverse: Boolean) {
        collection(handle: $handle) { products(first: $first, sortKey: $sortKey, reverse: $reverse) { edges { node { ${PRODUCT_FIELDS} } } } }
      }`,
      { handle: TRENDING_HANDLE, first: limit, sortKey, reverse },
    );
    const edges = data?.data?.collection?.products?.edges ?? [];
    return edges.map((e: { node: unknown }) => mapProduct(e.node));
  }

  let query: string | null = null;
  const dept = getDepartment(categorySlug);
  const isNewest = categorySlug === "new-in";
  const isSale = categorySlug === "sale";
  if (categorySlug === "fashion") query = FASHION_TYPES.map((t) => `product_type:"${t}"`).join(" OR ");
  else if (dept) {
    const parts = [
      ...dept.matchTypes.map((t) => `product_type:"${t}"`),
      ...dept.matchTags.map((t) => `tag:"${t}"`),
    ];
    // Game Day products aren't tagged yet; match their football titles until they are.
    if (dept.slug === "game-day") parts.push("title:football");
    query = parts.join(" OR ");
  }
  else if (categorySlug && categorySlug !== "shop" && !isNewest && !isSale) query = `product_type:${categorySlug}`;

  const { sortKey, reverse } = isNewest || isSale
    ? { sortKey: "CREATED_AT", reverse: true }
    : sortArgs(sort);
  const data = await storefrontApiRequest(
    `query($first: Int!, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
      products(first: $first, query: $query, sortKey: $sortKey, reverse: $reverse) { edges { node { ${PRODUCT_FIELDS} } } }
    }`,
    { first: isSale ? 100 : limit, query, sortKey, reverse },
  );
  const edges = data?.data?.products?.edges ?? [];
  const products = edges.map((e: { node: unknown }) => mapProduct(e.node));
  return isSale
    ? products.filter((product) => product.compareAtPrice && parseFloat(product.compareAtPrice.amount) > parseFloat(product.price.amount))
    : products;
}

export async function fetchProductByHandle(handle: string): Promise<Product | null> {
  const data = await storefrontApiRequest(
    `query($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`,
    { handle },
  );
  const p = data?.data?.product;
  return p ? mapProduct(p) : null;
}

export function formatPrice(money: Money | { amount: string | number; currencyCode: string }): string {
  const amount = typeof money.amount === "string" ? parseFloat(money.amount) : money.amount;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: money.currencyCode,
    }).format(amount);
  } catch {
    return `${money.currencyCode} ${amount.toFixed(2)}`;
  }
}

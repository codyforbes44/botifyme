import { supabase } from "@/integrations/supabase/client";
import pantheonImage from "@/assets/pantheon.jpg";
import eclipseImage from "@/assets/eclipse.jpg";
import haloImage from "@/assets/halo.jpg";
import obliqueImage from "@/assets/oblique.jpg";
import lintelImage from "@/assets/lintel.jpg";
import shadowlineImage from "@/assets/shadowline.jpg";
import organicEarring from "@/assets/organic-earring.png";
import linkBracelet from "@/assets/link-bracelet.png";

// Map stored image filenames to bundled asset imports so DB-driven products
// can resolve to the same optimized images the storefront already ships.
const imageMap: Record<string, string> = {
  "pantheon.jpg": pantheonImage,
  "eclipse.jpg": eclipseImage,
  "halo.jpg": haloImage,
  "oblique.jpg": obliqueImage,
  "lintel.jpg": lintelImage,
  "shadowline.jpg": shadowlineImage,
  "organic-earring.png": organicEarring,
  "link-bracelet.png": linkBracelet,
};

export function resolveImage(name?: string | null, fallback?: string): string {
  if (name && imageMap[name]) return imageMap[name];
  return fallback ?? pantheonImage;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  currency: string;
  image_url: string | null;
  lifestyle_image_url: string | null;
  material: string | null;
  dimensions: string | null;
  weight: string | null;
  editor_notes: string | null;
  description: string | null;
  is_new: boolean;
  sort_order: number;
  category: ProductCategory | null;
}

export type SortOption =
  | "featured"
  | "price-low"
  | "price-high"
  | "newest"
  | "name";

interface FetchProductsOptions {
  categorySlug?: string;
  sort?: SortOption;
  limit?: number;
}

function orderBy(sort: SortOption | undefined) {
  switch (sort) {
    case "price-low":
      return { column: "price", ascending: true } as const;
    case "price-high":
      return { column: "price", ascending: false } as const;
    case "newest":
      return { column: "created_at", ascending: false } as const;
    case "name":
      return { column: "name", ascending: true } as const;
    default:
      return { column: "sort_order", ascending: true } as const;
  }
}

export async function fetchProducts(
  opts: FetchProductsOptions = {},
): Promise<Product[]> {
  const { categorySlug, sort, limit } = opts;
  const { column, ascending } = orderBy(sort);

  let query = supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .order(column, { ascending })
    .eq("status", "active");

  if (limit) query = query.limit(limit);

  if (categorySlug && categorySlug !== "shop" && categorySlug !== "new-in") {
    // Resolve the category by slug, then filter by its id — reliable across
    // PostgREST nested-filter naming regardless of the relation alias.
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", categorySlug)
      .maybeSingle();

    if (!cat) return [];
    query = query.eq("category_id", cat.id);
  } else if (categorySlug === "new-in") {
    query = query.eq("is_new", true);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as unknown as Product[];
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return (data as unknown as Product) ?? null;
}

export async function fetchProductBySlug(
  slug: string,
): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return (data as unknown as Product) ?? null;
}

export function formatPrice(price: number, currency = "EUR"): string {
  try {
    return new Intl.NumberFormat("en-EU", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `€${price.toLocaleString("en-EU")}`;
  }
}

import { useMemo, useState } from "react";
import { usePageMeta } from "@/lib/usePageMeta";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import CategoryHeader from "../components/category/CategoryHeader";
import FilterSortBar from "../components/category/FilterSortBar";
import ProductCard from "../components/product/ProductCard";
import AgeGate from "@/components/AgeGate";
import { fetchProducts, TRENDING_HANDLE, type SortOption } from "@/lib/products";
import NotFound from "./NotFound";
import { getDepartment, DEPARTMENTS } from "@/lib/departments";
import fashionHero from "@/assets/fashion-hero.jpg";
import { Button } from "@/components/ui/button";

const optionValues = (products: Awaited<ReturnType<typeof fetchProducts>>, name: string) => {
  const set = new Set<string>();
  products.forEach((p) => p.options.filter((o) => o.name.toLowerCase() === name).forEach((o) => o.values.forEach((v) => set.add(v))));
  return [...set];
};

const CategoryView = () => {
  const { category } = useParams();
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);

  const categorySlug = category?.toLowerCase();
  const dept = getDepartment(categorySlug);
  const isFashion = !!dept || categorySlug === "fashion";

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products", categorySlug ?? "all", sortBy],
    queryFn: () => fetchProducts({ categorySlug, sort: sortBy }),
  });

  const sizes = useMemo(() => optionValues(products, "size"), [products]);
  const colors = useMemo(() => optionValues(products, "color"), [products]);

  const filtered = products.filter((p) => {
    const has = (name: string, val: string | null) =>
      !val || p.variants.some((v) => v.availableForSale && v.selectedOptions.some((o) => o.name.toLowerCase() === name && o.value === val));
    return has("size", size) && has("color", color);
  });

  const title = dept?.label
    ?? (categorySlug === "new-in" ? "New!"
      : categorySlug === "sale" ? "Big Fall Sale"
        : categorySlug === "fashion" ? "Fashion"
          : category ? category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "All Products");
  usePageMeta({
    title: `${title} — Shop ${title} | BOTIFY`,
    description: `Shop ${title.toLowerCase()} at Botify: trending, hand-picked finds, quality-checked and shipped to your door.`,
  });

  const chip = (val: string, active: boolean, onClick: () => void) => (
    <Button key={val} variant="outline" size="sm" aria-pressed={active} onClick={onClick} className={`${active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground"}`}>
      {val}
    </Button>
  );

  const content = (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content">
        {isFashion ? (
          <section className="relative min-h-[420px] md:min-h-[520px] overflow-hidden border-b border-border">
            <img src={dept?.image ?? fashionHero} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
            <div className="relative min-h-[420px] md:min-h-[520px] max-w-7xl mx-auto px-4 md:px-8 flex flex-col justify-end pb-10 md:pb-14">
              <p className="editorial-kicker mb-3">BOTIFY Fashion</p>
              <h1 className="font-display text-5xl sm:text-7xl md:text-8xl leading-[0.9] italic">{title}</h1>
              <p className="text-foreground/75 mt-5 max-w-lg text-sm md:text-base">{dept?.blurb ?? "Swim, intimates, jewelry and more — curated drops."}</p>
            </div>
          </section>
        ) : (
          <CategoryHeader category={title} />
        )}

        <FilterSortBar itemCount={filtered.length} sortBy={sortBy} setSortBy={setSortBy} />

        {(sizes.length > 0 || colors.length > 0) && (
          <details className="group border-b border-border px-4 md:px-8" open={false}>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-wider">
              Filter options
              <span aria-hidden className="text-primary group-open:rotate-45 transition-transform">+</span>
            </summary>
            <div className="max-h-[45svh] space-y-4 overflow-y-auto pb-5">
            {sizes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase tracking-widest text-muted-foreground w-14">Size</span>
                {sizes.map((s) => chip(s, size === s, () => setSize(size === s ? null : s)))}
              </div>
            )}
            {colors.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase tracking-widest text-muted-foreground w-14">Color</span>
                {colors.map((c) => chip(c, color === c, () => setColor(color === c ? null : c)))}
              </div>
            )}
            </div>
          </details>
        )}

        <section className="mx-auto max-w-7xl px-4 md:px-8 py-8 md:py-14">
          {isLoading ? (
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${isFashion ? "aspect-[3/4]" : "aspect-square"} bg-surface-raised animate-pulse`} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-border p-16 text-center">
              <p className="font-display text-2xl font-bold tracking-tighter mb-2 uppercase">No products found</p>
              <p className="text-muted-foreground">New drops land soon.</p>
            </div>
          ) : (
            <div className={`grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-px bg-border ${isFashion ? "[&_.aspect-square]:aspect-[3/4]" : ""}`}>
              {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );

  return dept?.adult ? <AgeGate>{content}</AgeGate> : content;
};

const KNOWN = new Set(["shop", "new-in", "sale", TRENDING_HANDLE, "fashion", ...DEPARTMENTS.map((d) => d.slug)]);

const Category = () => {
  const { category } = useParams();
  if (!KNOWN.has((category ?? "").toLowerCase())) return <NotFound />;
  return <CategoryView />;
};

export default Category;

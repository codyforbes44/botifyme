import { usePageMeta } from "@/lib/usePageMeta";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import ProductCard from "@/components/product/ProductCard";
import { searchProducts } from "@/lib/catalog";
import { BRAND } from "@/lib/brand";

const Search = () => {
  const [params] = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const { data: products = [], isFetching, isError } = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchProducts(q),
    enabled: q.length > 0,
  });

  usePageMeta({
    title: (q ? `Search: ${q}` : "Search") + " — " + BRAND.name,
    description: q
      ? `Botify search results for "${q}" — trending, hand-picked products.`
      : "Search Botify's hand-picked trending products by name or keyword.",
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        <p className="editorial-kicker mb-3">Search</p>
        <h1 className="mb-8 font-display text-4xl italic leading-none md:text-6xl">
          {q ? <>Results for “{q}”</> : "Search the store"}
        </h1>

        {!q ? (
          <p className="text-muted-foreground">Type a product name or keyword in the search box above.</p>
        ) : isFetching ? (
          <div className="flex items-center gap-3 py-16 text-muted-foreground" role="status">
            <Loader2 className="animate-spin" size={20} /> Searching…
          </div>
        ) : isError ? (
          <p className="py-16 text-muted-foreground">Search is unavailable right now. Please try again.</p>
        ) : products.length === 0 ? (
          <div className="py-16">
            <p className="mb-2 font-display text-2xl italic">No results for “{q}”</p>
            <p className="mb-8 text-muted-foreground">Try another term, or a broader word like “dress” or “set”.</p>
            <Link to="/category/shop" className="inline-block bg-primary px-8 py-4 font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-foreground">
              Shop all
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-xs uppercase tracking-wider text-muted-foreground">{products.length} product{products.length === 1 ? "" : "s"}</p>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Search;

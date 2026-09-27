import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import ProductCard from "@/components/product/ProductCard";
import NotFound from "./NotFound";
import { fetchCollection } from "@/lib/catalog";
import { BRAND } from "@/lib/brand";

const Collection = () => {
  const { handle = "" } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ["collection", handle], queryFn: () => fetchCollection(handle) });
  const title = data?.title === "Home page" ? "Featured" : data?.title;

  useEffect(() => {
    if (title) document.title = `${title} — ${BRAND.name}`;
  }, [title]);

  if (!isLoading && !data) return <NotFound />;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        <p className="editorial-kicker mb-3">Collection</p>
        <h1 className="mb-8 font-display text-4xl italic leading-none md:text-6xl">{title ?? "\u00a0"}</h1>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square animate-pulse bg-muted/20" />)
            : data!.products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        {!isLoading && data!.products.length === 0 && <p className="text-muted-foreground">No products in this collection yet.</p>}
      </main>
      <Footer />
    </div>
  );
};

export default Collection;

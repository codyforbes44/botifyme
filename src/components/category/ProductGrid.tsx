import { useQuery } from "@tanstack/react-query";
import ProductCard from "@/components/product/ProductCard";
import { fetchProducts, type SortOption } from "@/lib/products";

interface ProductGridProps {
  categorySlug?: string;
  sortBy?: SortOption;
}

const ProductGrid = ({ categorySlug, sortBy }: ProductGridProps) => {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products", categorySlug ?? "all", sortBy ?? "featured"],
    queryFn: () => fetchProducts({ categorySlug, sort: sortBy ?? "featured" }),
  });

  if (isLoading) {
    return (
      <section className="w-full px-6 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square mb-3 bg-muted/20 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="w-full px-6 mb-16">
        <p className="text-sm font-light text-muted-foreground">No products found.</p>
      </section>
    );
  }

  return (
    <section className="w-full px-6 mb-16">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
};

export default ProductGrid;

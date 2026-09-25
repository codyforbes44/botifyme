import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Pagination from "./Pagination";
import {
  fetchProducts,
  formatPrice,
  resolveImage,
  type Product,
  type SortOption,
} from "@/lib/products";

interface ProductGridProps {
  categorySlug?: string;
  sortBy?: SortOption;
}

const ProductCard = ({ product }: { product: Product }) => {
  const lifestyle = resolveImage(product.lifestyle_image_url, product.image_url);

  return (
    <Link to={`/product/${product.id}`}>
      <Card className="border-none shadow-none bg-transparent group cursor-pointer">
        <CardContent className="p-0">
          <div className="aspect-square mb-3 overflow-hidden bg-muted/10 relative">
            <img
              src={resolveImage(product.image_url)}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-300 group-hover:opacity-0"
            />
            <img
              src={lifestyle}
              alt={`${product.name} lifestyle`}
              className="absolute inset-0 w-full h-full object-cover transition-all duration-300 opacity-0 group-hover:opacity-100"
            />
            <div className="absolute inset-0 bg-black/[0.03]"></div>
            {product.is_new && (
              <div className="absolute top-2 left-2 px-2 py-1 text-xs font-medium text-black">
                NEW
              </div>
            )}
          </div>
          <div className="space-y-1">
            <p className="text-sm font-light text-foreground">
              {product.category?.name ?? ""}
            </p>
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-medium text-foreground">
                {product.name}
              </h3>
              <p className="text-sm font-light text-foreground">
                {formatPrice(product.price, product.currency)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

const ProductGrid = ({ categorySlug, sortBy }: ProductGridProps) => {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products", categorySlug ?? "all", sortBy ?? "featured"],
    queryFn: () =>
      fetchProducts({ categorySlug, sort: sortBy ?? "featured" }),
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
        <p className="text-sm font-light text-muted-foreground">
          No products found.
        </p>
      </section>
    );
  }

  return (
    <section className="w-full px-6 mb-16">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <Pagination />
    </section>
  );
};

export default ProductGrid;

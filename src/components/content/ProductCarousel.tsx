import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { useQuery } from "@tanstack/react-query";
import ProductCard from "@/components/product/ProductCard";
import { fetchProducts } from "@/lib/products";

interface ProductCarouselProps {
  limit?: number;
  categorySlug?: string;
  excludeId?: string;
}

const ProductCarousel = ({ limit = 8, categorySlug, excludeId }: ProductCarouselProps) => {
  const { data: products = [] } = useQuery({
    queryKey: ["products", "carousel", categorySlug ?? "all", limit],
    queryFn: () => fetchProducts({ categorySlug, sort: "featured", limit }),
  });

  const items = excludeId ? products.filter((p) => p.id !== excludeId) : products;
  if (items.length === 0) return null;

  return (
    <section className="w-full mb-16 px-4 md:px-8">
      <Carousel opts={{ align: "start", loop: false }} className="w-full">
        <CarouselContent>
          {items.map((p) => (
            <CarouselItem key={p.id} className="basis-[82%] min-[420px]:basis-1/2 md:basis-1/3 lg:basis-1/4 pr-px">
              <ProductCard product={p} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
};

export default ProductCarousel;

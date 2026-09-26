import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import ProductImageGallery from "../components/product/ProductImageGallery";
import ProductInfo from "../components/product/ProductInfo";
import ProductDescription from "../components/product/ProductDescription";
import ProductCarousel from "../components/content/ProductCarousel";
import { fetchProductByHandle } from "@/lib/products";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function setMeta(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

const ProductDetail = () => {
  const { handle } = useParams();

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", handle],
    queryFn: () => fetchProductByHandle(handle as string),
    enabled: !!handle,
  });

  useEffect(() => {
    if (!product) return;
    document.title = product.seo.title || `${product.name} | BOTIFY`;
    setMeta("description", product.seo.description || product.description.slice(0, 155));
  }, [product]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-6 px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <div className="aspect-square bg-muted/20 animate-pulse" />
            <div className="lg:pl-12 mt-8 lg:mt-0 space-y-4">
              <div className="h-4 w-24 bg-muted/20 animate-pulse" />
              <div className="h-8 w-48 bg-muted/20 animate-pulse" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-6 px-6">
          <p className="text-sm font-light text-muted-foreground">This product could not be found.</p>
        </main>
        <Footer />
      </div>
    );
  }

  const type = product.productType;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="pt-6">
        <section className="w-full px-4 md:px-8 max-w-[1600px] mx-auto">
          <div className="lg:hidden mb-6">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{product.name}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <ProductImageGallery product={product} />
            <div className="lg:pl-12 mt-8 lg:mt-0 lg:sticky lg:top-6 lg:h-fit">
              <ProductInfo key={product.id} product={product} />
              <ProductDescription product={product} />
            </div>
          </div>
        </section>

        <section className="w-full mt-16 lg:mt-24">
          <h2 className="mb-6 px-4 md:px-8 font-display text-4xl italic text-foreground">You might also like</h2>
          <ProductCarousel excludeId={product.id} />
        </section>

        {type && (
          <section className="w-full">
            <h2 className="mb-6 px-4 md:px-8 font-display text-4xl italic text-foreground">More {type}</h2>
            <ProductCarousel categorySlug={type.toLowerCase()} excludeId={product.id} />
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;

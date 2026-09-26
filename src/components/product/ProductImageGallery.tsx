import { useState, useRef } from "react";
import ImageZoom from "./ImageZoom";
import type { Product } from "@/lib/products";
import { Button } from "@/components/ui/button";

// Expected order per listing checklist: hero, lifestyle, scale reference, detail close-up.
const ProductImageGallery = ({ product }: { product: Product }) => {
  const [current, setCurrent] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const endX = useRef<number | null>(null);

  const images = product.images.map((i) => i.url);
  if (images.length === 0) {
    return <div className="w-full aspect-square bg-muted/20" />;
  }

  const open = (i: number) => {
    setZoomIndex(i);
    setIsZoomOpen(true);
  };

  const onTouchEnd = () => {
    if (startX.current == null || endX.current == null) return;
    const d = startX.current - endX.current;
    if (Math.abs(d) > 50) {
      setCurrent((p) => (d > 0 ? (p + 1) % images.length : (p - 1 + images.length) % images.length));
    }
    startX.current = endX.current = null;
  };

  return (
    <div className="w-full">
      <div className="hidden lg:block space-y-4">
        {images.map((src, i) => (
          <div key={i} className="w-full aspect-square overflow-hidden cursor-pointer group" onClick={() => open(i)}>
            <img
              src={src}
              alt={product.images[i]?.altText ?? `${product.name} view ${i + 1}`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        ))}
      </div>

      <div className="lg:hidden">
        <div
          className="w-full aspect-square overflow-hidden cursor-pointer touch-pan-y"
          onClick={() => open(current)}
          onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
          onTouchMove={(e) => (endX.current = e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          <img src={images[current]} alt={`${product.name} view ${current + 1}`} className="w-full h-full object-cover select-none" />
        </div>
        {images.length > 1 && (
          <div className="flex justify-center mt-4 gap-2">
            {images.map((_, i) => (
              <Button
                variant="ghost"
                size="icon"
                key={i}
                aria-label={`Image ${i + 1}`}
                onClick={() => setCurrent(i)}
                className="h-10 w-10 p-0"
              >
                <span className={`block h-2 w-2 ${i === current ? "bg-primary" : "bg-muted"}`} />
              </Button>
            ))}
          </div>
        )}
      </div>

      <ImageZoom images={images} initialIndex={zoomIndex} isOpen={isZoomOpen} onClose={() => setIsZoomOpen(false)} />
    </div>
  );
};

export default ProductImageGallery;

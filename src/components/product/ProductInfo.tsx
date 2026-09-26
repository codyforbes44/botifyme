import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Loader2, Minus, Plus } from "lucide-react";
import { formatPrice, type Product } from "@/lib/products";
import { useCartStore } from "@/stores/cartStore";
import { getDepartmentByType } from "@/lib/departments";

const ProductInfo = ({ product }: { product: Product }) => {
  const [quantity, setQuantity] = useState(1);
  const [variantId, setVariantId] = useState(product.variants[0]?.id);
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const price = variant?.price ?? product.price;
  const compare =
    variant?.compareAtPrice && parseFloat(variant.compareAtPrice.amount) > parseFloat(price.amount)
      ? variant.compareAtPrice
      : null;
  const hasVariants = product.variants.length > 1;
  const available = variant?.availableForSale ?? false;

  const dept = getDepartmentByType(product.productType);
  const categorySlug = dept?.slug ?? (product.productType ? product.productType.toLowerCase() : "shop");

  const handleAdd = async () => {
    if (!variant) return;
    await addItem({
      product: { id: product.id, handle: product.handle, name: product.name, productType: product.productType, images: product.images },
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity,
      selectedOptions: variant.selectedOptions,
    });
    toast.success(`${product.name} added to your bag`, { position: "top-center" });
  };

  return (
    <div className="space-y-6">
      <div className="hidden lg:block">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
            {product.productType && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild><Link to={`/category/${categorySlug}`}>{product.productType}</Link></BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>{product.name}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex justify-between items-start gap-4">
        <div>
          <p className="editorial-kicker mb-2">{product.productType}</p>
          <h1 className="text-4xl md:text-6xl italic leading-[0.95] text-foreground">{product.name}</h1>
        </div>
        <div className="text-right">
          {compare && (
            <p className="text-sm font-light text-muted-foreground line-through">{formatPrice(compare)}</p>
          )}
          <p className="text-xl font-light text-foreground">{formatPrice(price)}</p>
        </div>
      </div>

      {product.hook && (
        <p className="text-base font-light text-foreground leading-relaxed">{product.hook}</p>
      )}

      {product.benefits.length > 0 && (
        <ul className="space-y-2 border-b border-border pb-6">
          {product.benefits.slice(0, 3).map((b, i) => (
            <li key={i} className="text-sm font-light text-muted-foreground">— {b}</li>
          ))}
        </ul>
      )}

      {hasVariants &&
        product.options.map((opt) => (
          <div key={opt.name} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-light text-foreground">{opt.name}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {opt.values.map((val) => {
                const match = product.variants.find((v) =>
                  v.selectedOptions.every((so) =>
                    so.name === opt.name ? so.value === val : variant?.selectedOptions.find((x) => x.name === so.name)?.value === so.value,
                  ),
                );
                const selected = variant?.selectedOptions.some((so) => so.name === opt.name && so.value === val);
                const soldOut = match && !match.availableForSale;
                return (
                  <Button
                    variant="outline"
                    key={val}
                    disabled={!match}
                    onClick={() => match && setVariantId(match.id)}
                    title={soldOut ? "Sold out" : undefined}
                    aria-pressed={selected}
                    aria-label={`${opt.name}: ${val}${soldOut ? ", sold out" : ""}`}
                    className={`px-3 h-10 text-sm normal-case tracking-normal ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border"} ${soldOut ? "line-through text-muted-foreground" : ""} disabled:opacity-40`}
                  >
                    {val}
                  </Button>
                );
              })}
            </div>
          </div>
        ))}

      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-light text-foreground">Quantity</span>
          <div className="flex items-center border border-border">
            <Button variant="ghost" size="sm" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-10 w-10 p-0 rounded-none" aria-label="Decrease">
              <Minus className="h-4 w-4" />
            </Button>
            <span className="h-10 flex items-center px-4 text-sm font-light min-w-12 justify-center border-x border-border">{quantity}</span>
            <Button variant="ghost" size="sm" onClick={() => setQuantity((q) => q + 1)} className="h-10 w-10 p-0 rounded-none" aria-label="Increase">
              <Plus className="h-4 w-4" />
        </Button>
      </div>

      {dept && (() => {
        const care = product.specs.filter((s) => /material|fabric|care|wash|cotton|polyester|nylon|spandex|metal|alloy/i.test(s));
        return care.length > 0 ? (
          <details className="border-t border-border pt-4">
            <summary className="text-sm font-bold uppercase tracking-widest cursor-pointer">Material & care</summary>
            <ul className="mt-3 space-y-1">
              {care.map((c, i) => <li key={i} className="text-sm text-muted-foreground">— {c}</li>)}
            </ul>
          </details>
        ) : null;
      })()}
    </div>

        <Button
          onClick={handleAdd}
          disabled={!available || isLoading}
          className="sticky bottom-0 z-20 w-full h-12 shadow-[0_-8px_24px_hsl(var(--background))] lg:static lg:shadow-none"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : available ? "Add to Bag" : "Sold out"}
        </Button>
      </div>
    </div>
  );
};

export default ProductInfo;

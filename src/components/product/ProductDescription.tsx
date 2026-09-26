import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/products";
import DOMPurify from "dompurify";

const Section = ({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border">
      <Button
        variant="ghost"
        onClick={() => setOpen(!open)}
        className="w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none"
      >
        <span>{title}</span>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </Button>
      {open && <div className="pb-6">{children}</div>}
    </div>
  );
};

const List = ({ items }: { items: string[] }) => (
  <ul className="space-y-2">
    {items.map((s, i) => (
      <li key={i} className="text-sm font-light text-muted-foreground">• {s}</li>
    ))}
  </ul>
);

// Judge.me widget slot. Renders once the Judge.me app is installed in Shopify.
const Reviews = ({ product }: { product: Product }) => {
  const numericId = product.id.split("/").pop();
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).jdgm?.initializeWidgets?.();
  }, [numericId]);
  return (
    <div>
      <div className="jdgm-widget jdgm-review-widget" data-id={numericId} />
      <p className="text-sm font-light text-muted-foreground">No reviews yet.</p>
    </div>
  );
};

const ProductDescription = ({ product }: { product: Product }) => {
  const sku = product.variants[0]?.sku;
  return (
    <div className="mt-8 border-t border-border">
      <Section title="Description" defaultOpen>
        {product.descriptionHtml ? (
          <div
            className="text-sm font-light text-muted-foreground leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.descriptionHtml) }}
          />
        ) : (
          <p className="text-sm font-light text-muted-foreground">{product.description}</p>
        )}
      </Section>

      {(product.specs.length > 0 || sku) && (
        <Section title="Specs">
          <div className="space-y-3">
            {product.specs.length > 0 && <List items={product.specs} />}
            {sku && (
              <div className="flex justify-between">
                <span className="text-sm font-light text-muted-foreground">SKU</span>
                <span className="text-sm font-light text-foreground">{sku}</span>
              </div>
            )}
          </div>
        </Section>
      )}

      {product.inBox.length > 0 && (
        <Section title="What's in the box">
          <List items={product.inBox} />
        </Section>
      )}

      <div className="lg:mb-16">
        <Section title="Customer Reviews">
          <Reviews product={product} />
        </Section>
      </div>
    </div>
  );
};

export default ProductDescription;

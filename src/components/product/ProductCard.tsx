import { Link } from "react-router-dom";
import { formatPrice, type Product } from "@/lib/products";

const ProductCard = ({ product }: { product: Product }) => {
  const primary = product.images[0]?.url;
  const secondary = product.images[1]?.url ?? primary;
  const onSale =
    product.compareAtPrice && Number(product.compareAtPrice.amount) > Number(product.price.amount);
  const badge = onSale ? "Sale" : product.is_new ? "New" : product.tags?.includes("viral") ? "Viral" : null;

  return (
    <Link to={`/product/${product.handle}`} className="group block bg-background p-3 sm:p-4 md:p-5 hover:bg-surface transition-colors h-full">
      <div className="aspect-square bg-surface-raised mb-4 relative overflow-hidden">
        {primary ? (
          <>
            <img
              src={primary}
              alt={product.images[0]?.altText ?? product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0"
            />
            <img
              src={secondary}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 opacity-0 group-hover:opacity-100"
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 text-4xl italic font-display font-bold">IMAGE</div>
        )}
        {badge && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider z-10 ${
              badge === "Sale" ? "bg-foreground text-background" : badge === "New" ? "bg-highlight text-highlight-foreground" : "bg-primary text-primary-foreground"
            }`}
          >
            {badge}
          </span>
        )}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
      </div>
      <div className="flex justify-between items-start gap-4">
        <div className="min-w-0">
          <h3 className="font-sans text-sm md:text-base font-semibold leading-snug mb-1 group-hover:text-primary transition-colors">{product.name}</h3>
          {product.productType && (
            <p className="text-muted-foreground text-xs uppercase tracking-widest">{product.productType}</p>
          )}
        </div>
        <div className="text-right whitespace-nowrap">
          <p className="text-sm md:text-base font-semibold">{formatPrice(product.price)}</p>
          {onSale && (
            <p className="text-xs text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;

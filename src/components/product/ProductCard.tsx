import { Link } from "react-router-dom";
import { formatPrice, type Product } from "@/lib/products";

const ProductCard = ({ product }: { product: Product }) => {
  const primary = product.images[0]?.url;
  const secondary = product.images[1]?.url ?? primary;

  return (
    <Link to={`/product/${product.handle}`} className="group block">
      <div className="aspect-square mb-3 overflow-hidden bg-muted/10 relative">
        {primary && (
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
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 opacity-0 group-hover:opacity-100"
            />
          </>
        )}
        {product.is_new && (
          <span className="absolute top-2 left-2 px-2 py-1 text-xs font-medium text-foreground">NEW</span>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-sm font-light text-muted-foreground">{product.productType}</p>
        <div className="flex justify-between items-start gap-2">
          <h3 className="text-sm font-medium text-foreground">{product.name}</h3>
          <div className="text-right whitespace-nowrap">
            {product.compareAtPrice && (
              <p className="text-xs font-light text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice)}
              </p>
            )}
            <p className="text-sm font-light text-foreground">{formatPrice(product.price)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;

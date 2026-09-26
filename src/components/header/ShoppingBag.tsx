import { useEffect } from "react";
import { X, Minus, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useCartStore } from "@/stores/cartStore";
import { formatPrice } from "@/lib/products";

interface ShoppingBagProps {
  isOpen: boolean;
  onClose: () => void;
  onViewFavorites?: () => void;
}

const ShoppingBag = ({ isOpen, onClose, onViewFavorites }: ShoppingBagProps) => {
  const { items, isLoading, isSyncing, updateQuantity, getCheckoutUrl, syncCart } = useCartStore();

  useEffect(() => {
    if (isOpen) syncCart();
  }, [isOpen, syncCart]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + parseFloat(i.price.amount) * i.quantity, 0);
  const currency = items[0]?.price.currencyCode ?? "USD";

  const handleCheckout = () => {
    const url = getCheckoutUrl();
    if (url) {
      window.location.assign(url);
    }
  };

  return (
    <div className="fixed inset-0 z-50 h-screen">
      <div className="absolute inset-0 bg-background/80 h-screen" onClick={onClose} />
      <div className="absolute right-0 top-0 h-screen w-full max-w-sm bg-background border-l border-border animate-slide-in-right flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-display text-3xl italic text-foreground">Your bag</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X size={20} />
          </Button>
        </div>

        <div className="flex-1 flex flex-col p-6 min-h-0">
          {onViewFavorites && (
            <div className="md:hidden mb-6 pb-6 border-b border-border">
              <button
                onClick={onViewFavorites}
                className="w-full py-3 px-4 border border-border text-sm font-light text-foreground"
              >
                View Favorites
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground text-sm text-center">
                Your shopping bag is empty.<br />Continue shopping to add items to your bag.
              </p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto space-y-6 mb-6 min-h-0">
                {items.map((item) => (
                  <div key={item.variantId} className="flex gap-4">
                    <div className="w-20 h-20 bg-muted/10 overflow-hidden flex-shrink-0">
                      {item.product.images[0] && (
                        <img src={item.product.images[0].url} alt={item.product.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1 gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-light text-muted-foreground">{item.product.productType}</p>
                          <h3 className="text-sm font-medium text-foreground truncate">{item.product.name}</h3>
                          {item.variantTitle !== "Default Title" && (
                            <p className="text-xs text-muted-foreground">{item.variantTitle}</p>
                          )}
                        </div>
                        <p className="text-sm font-light text-foreground">{formatPrice(item.price)}</p>
                      </div>
                      <div className="flex items-center border border-border w-fit mt-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="h-10 w-10"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </Button>
                        <span className="px-3 py-2 text-sm font-light min-w-[40px] text-center">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="h-10 w-10"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-light text-foreground">Subtotal</span>
                  <span className="text-sm font-medium text-foreground">
                    {formatPrice({ amount: subtotal, currencyCode: currency })}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Shipping and taxes calculated at checkout</p>
                <Button
                  className="w-full rounded-none"
                  size="lg"
                  onClick={handleCheckout}
                  disabled={isLoading || isSyncing}
                >
                  {isLoading || isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Checkout"}
                </Button>
                <Button variant="outline" className="w-full rounded-none" size="lg" onClick={onClose} asChild>
                  <Link to="/category/shop">Continue Shopping</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShoppingBag;

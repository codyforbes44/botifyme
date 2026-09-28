import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail, Package, Truck, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { supabase } from "@/integrations/supabase/client";

const steps = [
  {
    icon: Mail,
    title: "Confirmation email",
    body: "A receipt with your order details is on its way to your inbox.",
  },
  {
    icon: Package,
    title: "We pack your order",
    body: "Your items are picked, quality-checked and packed with care.",
  },
  {
    icon: Truck,
    title: "Shipped & tracked",
    body: "Once it ships, you'll get a tracking link so you can follow it to your door.",
  },
];

const ThankYou = () => {
  const [searchParams] = useSearchParams();
  const orderParam = searchParams.get("order");
  const clearCart = useCartStore((s) => s.clearCart);
  const [lookedUpOrder, setLookedUpOrder] = useState<string | null>(null);
  const [lookupDone, setLookupDone] = useState(false);
  const attempts = useRef(0);

  useEffect(() => {
    // Capture the cart id before clearing — it lets us find the real order number.
    const cartId = useCartStore.getState().cartId;
    clearCart();

    if (orderParam || !cartId) {
      setLookupDone(true);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      attempts.current += 1;
      try {
        const { data, error } = await supabase.functions.invoke("order-lookup", {
          body: { cartToken: cartId },
        });
        if (!cancelled && !error && data?.order) {
          setLookedUpOrder(String(data.order));
          setLookupDone(true);
          return;
        }
      } catch {
        // retry below
      }
      if (cancelled) return;
      if (attempts.current < 10) {
        timer = setTimeout(poll, 3000);
      } else {
        setLookupDone(true);
      }
    };

    // Give Shopify a moment to create the order after checkout redirect.
    timer = setTimeout(poll, 2000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [orderParam, clearCart]);

  const orderNumber = orderParam ?? lookedUpOrder;
  const confirming = !orderParam && !lookedUpOrder && !lookupDone;

  return (
    <main id="main-content" className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:py-24">
        <CheckCircle2 className="mb-6 h-14 w-14 text-primary" strokeWidth={1.5} aria-hidden />

        <p className="editorial-kicker mb-3">Order confirmed</p>
        <h1 className="font-display text-4xl italic text-foreground sm:text-5xl">
          {orderNumber ? `Order #${orderNumber}` : "Thank you"}
        </h1>
        <p className="mt-3 font-display text-2xl italic text-foreground sm:text-3xl">
          Your order was received
        </p>

        <p className="mt-6 max-w-md text-sm font-light leading-relaxed text-muted-foreground">
          {confirming
            ? "Confirming your order number with our store…"
            : "Thank you for shopping with Botify. A confirmation email is on its way to you with your order summary."}
        </p>

        <section aria-label="What happens next" className="mt-12 w-full text-left">
          <h2 className="mb-6 text-center font-display text-2xl italic text-foreground">
            What happens next
          </h2>
          <ol className="space-y-4">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="flex items-start gap-4 border border-border bg-surface p-5"
              >
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center border border-border bg-background">
                  <step.icon className="h-5 w-5 text-primary" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-foreground">
                    <span className="text-primary">{i + 1}. </span>
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm font-light leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-12 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button asChild size="lg" className="w-full rounded-none sm:w-auto">
            <Link to="/">
              <Home className="mr-2 h-4 w-4" aria-hidden />
              Continue shopping
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full rounded-none sm:w-auto">
            <Link to="/contact">Need help? Contact us</Link>
          </Button>
        </div>
      </div>
    </main>
  );
};

export default ThankYou;

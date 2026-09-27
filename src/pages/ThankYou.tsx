import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail, Package, Truck, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";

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

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <main id="main-content" className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:py-24">
        <CheckCircle2 className="mb-6 h-14 w-14 text-primary" strokeWidth={1.5} aria-hidden />

        <p className="editorial-kicker mb-3">Order confirmed</p>
        <h1 className="font-display text-4xl italic text-foreground sm:text-5xl">
          {orderParam ? `Order #${orderParam}` : "Thank you"}
        </h1>
        <p className="mt-3 font-display text-2xl italic text-foreground sm:text-3xl">
          Your order was received
        </p>

        <p className="mt-6 max-w-md text-sm font-light leading-relaxed text-muted-foreground">
          Thank you for shopping with Botify. A confirmation email is on its way to you
          with your order summary.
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

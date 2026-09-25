import { usePageMeta } from "@/lib/usePageMeta";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { BRAND } from "@/lib/brand";

const SUPPORT_EMAIL = "hello@botify.me";

const faqs = [
  {
    q: "How do I order?",
    a: "Browse the shop, add the items you want to your bag, and check out. Checkout is powered by Shopify, so your payment details stay secure.",
  },
  {
    q: "How does shipping work?",
    a: "Free shipping on orders over $50. Every order ships with tracking, so you can follow it from our door to yours.",
  },
  {
    q: "What is your return policy?",
    a: "We accept returns within 30 days of delivery. See our Returns & Refunds policy for the details.",
  },
  {
    q: "Will products go out of stock?",
    a: "New finds are added regularly, and popular items can sell out fast. If something you love is in stock, grab it while you can.",
  },
  {
    q: "How do I get support?",
    a: `Email us at ${SUPPORT_EMAIL} and we'll get back to you.`,
  },
];

const Faq = () => {
  usePageMeta({
    title: `FAQ — ${BRAND.name}`,
    description: "Answers about ordering, shipping, returns, and product availability at Botify.",
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-20">
        <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-4">Help center</p>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-16">FAQ</h1>

        <div className="space-y-px bg-border border border-border">
          {faqs.map(({ q, a }) => (
            <div key={q} className="bg-background p-8">
              <h2 className="text-lg md:text-xl font-bold tracking-tighter mb-3 flex items-start gap-3">
                <span className="text-highlight text-xs mt-1.5">+</span>
                {q}
              </h2>
              <p className="text-muted-foreground font-light leading-relaxed">{a}</p>
            </div>
          ))}
        </div>

        <p className="mt-12 text-sm font-light text-muted-foreground">
          Still have a question? Email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default Faq;

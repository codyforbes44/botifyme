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
      <main id="main-content" className="max-w-4xl mx-auto px-4 md:px-8 py-14 md:py-24">
        <p className="editorial-kicker mb-4">Help center</p>
        <h1 className="text-7xl md:text-9xl italic leading-none mb-14">FAQ</h1>

        <div className="space-y-px bg-border border border-border">
          {faqs.map(({ q, a }) => (
            <div key={q} className="bg-background grid gap-3 p-6 md:grid-cols-[2rem_1fr_2fr] md:gap-6 md:p-8">
              <span className="text-highlight text-sm">+</span>
              <h2 className="text-2xl md:text-3xl italic leading-tight">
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

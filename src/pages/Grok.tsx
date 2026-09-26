import { Link } from "react-router-dom";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { usePageMeta } from "@/lib/usePageMeta";

const Grok = () => {
  usePageMeta({
    title: "Grok Bot Integration | BOTIFY",
    description:
      "Secure token endpoint for the authorized Grok Bot Slack integration. Access requires a key.",
  });

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Integrations
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">
          Grok Bot Integration
        </h1>
        <div className="mt-8 space-y-5 text-base leading-relaxed text-muted-foreground">
          <p>
            This site exposes a secure token endpoint that provides the store's
            Slack bot token to the authorized Grok Bot integration.
          </p>
          <p>
            Access to the endpoint requires an access key. Requests without a
            valid key are rejected, and no credentials are ever exposed on this
            page or anywhere in the storefront.
          </p>
          <p>
            If you operate the Grok Bot integration and need access, contact the
            store owner to request a key.
          </p>
        </div>
        <Link
          to="/"
          className="mt-10 inline-block border border-foreground px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-foreground hover:text-background"
        >
          Back to shop
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default Grok;

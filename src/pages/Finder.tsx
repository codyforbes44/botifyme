import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { Loader2 } from "lucide-react";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ProductCard from "@/components/product/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import { fetchProductByHandle } from "@/lib/products";

interface Pick {
  handle: string;
  reason: string;
}

const EXAMPLES = [
  "Delicate gold earrings for everyday wear",
  "A bold statement bracelet for a wedding",
  "A minimalist gift for my sister under $200",
];

const PickCard = ({ pick }: { pick: Pick }) => {
  const { data: product } = useQuery({
    queryKey: ["product", pick.handle],
    queryFn: () => fetchProductByHandle(pick.handle),
  });
  if (!product) return <div className="aspect-square bg-muted/20 animate-pulse" />;
  return (
    <div className="space-y-2">
      <ProductCard product={product} />
      {pick.reason && <p className="text-xs font-light text-muted-foreground italic">{pick.reason}</p>}
    </div>
  );
};

const Finder = () => {
  const [searchParams] = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [picks, setPicks] = useState<Pick[]>([]);
  const autoRan = useRef(false);

  useEffect(() => {
    document.title = "Find it with AI - VIRALDROP";
  }, []);

  useEffect(() => {
    if (initialQ.trim().length >= 3 && !autoRan.current) {
      autoRan.current = true;
      submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQ]);

  const submit = async () => {
    if (query.trim().length < 3 || loading) return;
    setLoading(true);
    setError(null);
    setSummary(null);
    setPicks([]);
    const { data, error } = await supabase.functions.invoke("recommend-products", { body: { query } });
    setLoading(false);
    if (error) {
      let msg = "Something went wrong. Please try again.";
      if (error instanceof FunctionsHttpError) {
        try {
          msg = (await error.context.json()).error ?? msg;
        } catch {
          /* keep default */
        }
      }
      setError(msg);
      return;
    }
    setSummary(data.summary ?? "");
    setPicks(data.picks ?? []);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-6 px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-light text-muted-foreground mb-2">AI-powered stylist</p>
          <h1 className="text-3xl md:text-4xl font-light text-foreground mb-4">Find it with AI</h1>
          <p className="text-sm font-light text-muted-foreground mb-6">
            Describe what you're looking for — the occasion, style, metal, or who it's for — and we'll suggest pieces from our collection.
          </p>
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            maxLength={500}
            placeholder="e.g. Simple silver hoops I can wear every day"
            className="rounded-none min-h-24 font-light"
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => setQuery(ex)}
                className="text-xs font-light px-3 py-1.5 border border-border text-muted-foreground hover:text-foreground"
              >
                {ex}
              </button>
            ))}
          </div>
          <Button onClick={submit} disabled={loading || query.trim().length < 3} className="mt-6 h-12 px-8 rounded-none font-light">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Find matches"}
          </Button>
        </div>

        {error && <p className="text-sm font-light text-destructive mb-10">{error}</p>}
        {summary !== null && <p className="text-base font-light text-foreground mb-6 max-w-2xl">{summary}</p>}
        {picks.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-16">
            {picks.map((p) => (
              <PickCard key={p.handle} pick={p} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Finder;

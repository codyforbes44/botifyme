import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { usePageMeta } from "@/lib/usePageMeta";
import { RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import ProductCard from "@/components/product/ProductCard";
import { fetchProducts, TRENDING_HANDLE } from "@/lib/products";
import { BRAND } from "@/lib/brand";
import { DEPARTMENTS } from "@/lib/departments";
import halloweenHero from "@/assets/botify-halloween-hero.jpg";

const trust = [
  { icon: ShieldCheck, title: "Secure checkout by Shopify", text: "" },
  { icon: Sparkles, title: "Hand-picked & quality-checked", text: "" },
  { icon: RotateCcw, title: "New finds added regularly", text: "" },
];

const Index = () => {
  usePageMeta({
    title: `${BRAND.name} — Trending products, hand-picked`,
    description: "Botify hunts the internet for viral products. Hand-picked winners, quality-checked, shipped to your door.",
  });

  const { data: trending, isLoading } = useQuery({
    queryKey: ["home-trending"],
    queryFn: async () => {
      const t = await fetchProducts({ categorySlug: TRENDING_HANDLE, limit: 6 });
      return t.length ? t : fetchProducts({ categorySlug: "shop", limit: 6 });
    },
  });

  const { data: fashion = [] } = useQuery({
    queryKey: ["home-fashion"],
    queryFn: () => fetchProducts({ categorySlug: "fashion", sort: "newest", limit: 4 }),
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Hero */}
        <section className="relative min-h-[min(80vh,760px)] flex flex-col items-center justify-center overflow-hidden px-6 py-24">
          <img
            src={halloweenHero}
            alt="Halloween fashion accessories curated by Botify"
            width={1920}
            height={1088}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-left sm:object-center"
          />
          <div className="absolute inset-0 bg-background/35" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-transparent to-background/70" />
          <div className="relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1 mb-6 border border-primary text-primary text-xs font-bold tracking-[0.2em] uppercase rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              VIRAL FINDS, CURATED
            </div>
            <h1 className="text-6xl md:text-9xl font-bold tracking-tighter leading-none mb-8">
              What's trending.
              <br />
              <span className="text-hype italic pr-4">Hand-picked.</span>
            </h1>
            <p className="max-w-xl mx-auto text-lg text-muted-foreground mb-10 font-light leading-relaxed">
              Botify spots the products blowing up online, stocks the winners, and ships them to you — no endless scrolling, no sketchy sellers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/category/shop" className="px-10 py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest hover:bg-foreground transition-all hover:-translate-y-1">
                Shop trending now
              </Link>
              <Link to="/about" className="px-10 py-4 border border-highlight/40 text-highlight font-bold uppercase tracking-widest hover:bg-highlight/10 transition-all">
                How it works
              </Link>
            </div>
          </div>
      </section>

        {/* Halloween HQ seasonal banner */}
        <section aria-label="Halloween HQ" className="relative overflow-hidden border-y border-border bg-surface">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -left-24 top-1/2 -translate-y-1/2 w-72 h-72 bg-primary/15 blur-[110px] rounded-full" />
            <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-72 h-72 bg-orange-500/15 blur-[110px] rounded-full" />
          </div>
          {/* subtle festive motifs */}
          <div className="absolute inset-0 pointer-events-none select-none text-2xl" aria-hidden="true">
            <span className="absolute top-5 left-[6%] opacity-25">🎃</span>
            <span className="absolute bottom-6 left-[20%] opacity-20">🦇</span>
            <span className="absolute top-7 right-[10%] opacity-20">👻</span>
            <span className="absolute bottom-5 right-[26%] opacity-20">🎃</span>
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left max-w-2xl">
              <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-4 flex items-center gap-2 justify-center md:justify-start">
                <span aria-hidden="true">🎃</span> HALLOWEEN HQ
              </p>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-4 leading-none">
                SPOOKY SEASON, <span className="text-primary">SORTED.</span>
              </h2>
              <p className="text-muted-foreground font-light leading-relaxed">
                Costumes, accessories & party picks are live. Shop the collection and find your look before the big night.
              </p>
            </div>
            <Link
              to="/category/costumes"
              className="shrink-0 px-10 py-4 bg-orange-500 text-black font-bold uppercase tracking-widest hover:bg-orange-400 transition-all hover:-translate-y-1"
            >
              Shop Halloween
            </Link>
          </div>
        </section>

        {/* Trust strip */}
        <section aria-label="Why shop with us" className="border-y border-border">
          <ul className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3">
            {trust.map(({ icon: Icon, title }) => (
              <li key={title} className="flex items-center gap-4 px-6 py-6 border-border [&:not(:last-child)]:sm:border-r">
                <Icon size={22} className="text-primary shrink-0" />
                <p className="text-sm font-bold uppercase tracking-widest">{title}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Product grid */}
        <section className="px-6 py-24 max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-16 gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.3em] uppercase text-muted-foreground mb-2">Featured picks</p>
              <h2 className="text-4xl font-bold tracking-tighter">HOTTEST RIGHT NOW</h2>
            </div>
            <Link to="/category/shop" className="text-sm font-bold border-b border-primary pb-1 hover:text-primary transition-colors whitespace-nowrap">
              View all products
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-background p-8">
                  <div className="aspect-square bg-surface-raised animate-pulse mb-8" />
                  <div className="h-5 w-2/3 bg-surface-raised animate-pulse" />
                </div>
              ))}
            </div>
          ) : trending && trending.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
              {trending.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="border border-border p-16 text-center">
              <p className="font-display text-2xl font-bold tracking-tighter mb-2">FIRST DROP LOADING…</p>
              <p className="text-muted-foreground">New products land soon. Join the list below to get first dibs.</p>
            </div>
          )}
        </section>

        {/* Shop Fashion */}
        <section className="px-6 pb-24 max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.3em] uppercase text-highlight mb-2">New · Fashion</p>
              <h2 className="text-4xl font-bold tracking-tighter">SHOP FASHION</h2>
            </div>
            <Link to="/category/fashion" className="text-sm font-bold border-b border-primary pb-1 hover:text-primary transition-colors whitespace-nowrap">
              All fashion
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DEPARTMENTS.map((d, i) => (
              <Link key={d.slug} to={`/category/${d.slug}`} className={`group relative overflow-hidden border border-border aspect-[3/4] ${i === 0 ? "md:col-span-2 md:row-span-2 md:aspect-auto" : ""}`}>
                <img src={d.image} alt={d.label} loading="lazy" width={768} height={1024} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <div className="absolute bottom-0 p-4">
                  <p className="font-display text-lg md:text-xl font-bold tracking-tighter uppercase group-hover:text-primary transition-colors">{d.label}</p>
                  <p className="text-xs text-muted-foreground hidden md:block">{d.blurb}</p>
                </div>
              </Link>
            ))}
          </div>

          {fashion.length > 0 && (
            <div className="mt-16">
              <h3 className="text-2xl font-bold tracking-tighter mb-8">NEW IN FASHION</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 [&_.aspect-square]:aspect-[3/4]">
                {fashion.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          )}
        </section>

      </main>
      <Footer />
    </div>
  );
};

export default Index;

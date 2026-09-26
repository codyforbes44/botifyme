import { usePageMeta } from "@/lib/usePageMeta";
import { PackageCheck, Sparkles, Truck } from "lucide-react";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { BRAND } from "@/lib/brand";

const steps = [
  {
    n: "01",
    icon: Sparkles,
    title: "We spot it",
    text: "We track what's blowing up online — the products everyone's talking about, before they sell out everywhere.",
  },
  {
    n: "02",
    icon: PackageCheck,
    title: "We stock it",
    text: "We hand-pick the winners and quality-check them. No knockoffs, no sketchy sellers — only the real thing.",
  },
  {
    n: "03",
    icon: Truck,
    title: "We ship it",
    text: "Orders ship to your door with tracking, so you know exactly when your next find arrives.",
  },
];

const About = () => {
  usePageMeta({
    title: `About — ${BRAND.name}`,
    description: "Botify spots what's trending online, hand-picks the winners, and ships them to you.",
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="max-w-5xl mx-auto px-4 md:px-8 py-14 md:py-24">
        <p className="editorial-kicker mb-4">About</p>
        <h1 className="text-6xl sm:text-7xl md:text-9xl italic leading-none mb-8">About Botify</h1>
        <p className="font-display text-2xl md:text-4xl text-foreground/80 leading-tight max-w-3xl mb-16 md:mb-24">
          Botify hunts the internet for the products everyone is talking about. We hand-pick the winners, stock them,
          and ship them to you — no endless scrolling, no knockoffs.
        </p>

        <div className="grid border-y border-border md:grid-cols-3">
          {steps.map(({ n, icon: Icon, title, text }) => (
            <div key={n} className="bg-background border-b last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 border-border p-6 md:p-8">
              <Icon className="text-primary mb-12" size={26} />
              <div>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-xs font-bold tracking-[0.3em] text-muted-foreground">{n}</span>
                  <h2 className="text-3xl italic">{title}</h2>
                </div>
                <p className="text-muted-foreground font-light leading-relaxed max-w-xl">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default About;

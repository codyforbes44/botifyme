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
      <main className="max-w-4xl mx-auto px-6 py-20">
        <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-4">About</p>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8">About Botify</h1>
        <p className="text-lg md:text-xl text-muted-foreground font-light leading-relaxed max-w-2xl mb-20">
          Botify hunts the internet for the products everyone is talking about. We hand-pick the winners, stock them,
          and ship them to you — no endless scrolling, no knockoffs.
        </p>

        <div className="space-y-px bg-border border border-border">
          {steps.map(({ n, icon: Icon, title, text }) => (
            <div key={n} className="bg-background flex items-start gap-6 p-8">
              <Icon className="text-primary shrink-0 mt-1" size={26} />
              <div>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-xs font-bold tracking-[0.3em] text-muted-foreground">{n}</span>
                  <h2 className="text-2xl font-bold tracking-tighter">{title}</h2>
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

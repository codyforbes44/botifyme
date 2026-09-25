import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import { DEPARTMENTS } from "@/lib/departments";
import { CONTACT_EMAIL } from "@/components/PolicyPage";

const SizeGuide = () => {
  useEffect(() => {
    document.title = "Size Guide — BOTIFY";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        <header>
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-2">Fit help</p>
          <h1 className="font-display text-5xl font-bold tracking-tighter uppercase">Size Guide</h1>
          <p className="text-muted-foreground mt-3">How to measure, plus size charts for every fashion department.</p>
        </header>

        <section className="border border-border p-8 space-y-3">
          <h2 className="font-display text-2xl font-bold tracking-tighter uppercase">How to measure</h2>
          <ul className="space-y-2 text-muted-foreground">
            <li>— <strong className="text-foreground">Bust:</strong> around the fullest part of your chest, tape level.</li>
            <li>— <strong className="text-foreground">Waist:</strong> around your natural waist, the narrowest point.</li>
            <li>— <strong className="text-foreground">Hips:</strong> around the fullest part of your hips.</li>
            <li>— <strong className="text-foreground">Rings:</strong> wrap a strip of paper around your finger, mark it, and measure the length.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold tracking-tighter uppercase">Size charts</h2>
          <div className="grid sm:grid-cols-2 gap-px bg-border border border-border">
            {DEPARTMENTS.map((d) => (
              <div key={d.slug} className="bg-background p-6">
                <Link to={`/category/${d.slug}`} className="font-bold uppercase tracking-wider hover:text-primary">{d.label}</Link>
                <p className="text-sm text-muted-foreground mt-1">Coming soon</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Unsure about fit? Email <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">{CONTACT_EMAIL}</a>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default SizeGuide;

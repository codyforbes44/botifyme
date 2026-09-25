import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { BRAND } from "@/lib/brand";

const Finder = () => {
  useEffect(() => {
    document.title = "AI Finder — " + BRAND.name;
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="flex flex-col items-center justify-center text-center px-6 py-32">
        <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-4">Coming soon</p>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6">AI Finder</h1>
        <p className="max-w-md text-muted-foreground font-light mb-10">
          Our AI product finder is coming soon. In the meantime, browse the latest drops.
        </p>
        <Link
          to="/"
          className="px-10 py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest hover:bg-foreground transition-colors"
        >
          Back to homepage
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default Finder;

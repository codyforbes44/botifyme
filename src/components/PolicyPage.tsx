import { useEffect, type ReactNode } from "react";
import Header from "./header/Header";
import Footer from "./footer/Footer";

export const CONTACT_EMAIL = "hello@botify.me";

interface Props {
  title: string;
  updated?: string;
  sections: Array<{ heading: string; body: ReactNode }>;
}

const PolicyPage = ({ title, updated = "September 25, 2026", sections }: Props) => {
  useEffect(() => {
    document.title = `${title} - BOTIFY`;
  }, [title]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-14 md:py-24">
          <header className="mb-14 border-b border-border pb-10">
            <p className="editorial-kicker mb-4">BOTIFY policies</p>
            <h1 className="text-5xl sm:text-7xl md:text-8xl italic leading-none text-foreground mb-4">{title}</h1>
            <p className="text-sm text-muted-foreground">Last updated: {updated}</p>
          </header>
          <div className="space-y-10">
            {sections.map((s) => (
              <section key={s.heading}>
                <h2 className="text-2xl md:text-3xl italic text-foreground mb-3">{s.heading}</h2>
                <div className="text-sm font-light text-muted-foreground leading-relaxed space-y-3">{s.body}</div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PolicyPage;

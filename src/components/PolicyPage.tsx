import { useEffect, type ReactNode } from "react";
import Header from "./header/Header";
import Footer from "./footer/Footer";

export const CONTACT_EMAIL = "hello@lineajewelry.com";

interface Props {
  title: string;
  updated?: string;
  sections: Array<{ heading: string; body: ReactNode }>;
}

const PolicyPage = ({ title, updated = "September 25, 2026", sections }: Props) => {
  useEffect(() => {
    document.title = `${title} - Linea Jewelry`;
  }, [title]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-6">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <header className="mb-12">
            <h1 className="text-4xl font-light text-foreground mb-2">{title}</h1>
            <p className="text-sm text-muted-foreground">Last updated: {updated}</p>
          </header>
          <div className="space-y-10">
            {sections.map((s) => (
              <section key={s.heading}>
                <h2 className="text-xl font-light text-foreground mb-3">{s.heading}</h2>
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

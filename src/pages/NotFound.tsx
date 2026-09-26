import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    document.title = "Page not found — BOTIFY";
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="min-h-[65svh] px-4 py-20 flex items-center justify-center">
        <div className="w-full max-w-4xl border-y border-border py-14 text-center">
          <p className="editorial-kicker mb-5">Error 404</p>
          <h1 className="mb-5 text-6xl sm:text-8xl md:text-9xl italic leading-none">Lost in the drop.</h1>
          <p className="mx-auto mb-9 max-w-md text-muted-foreground">That page is no longer here, or may never have existed.</p>
          <div className="flex flex-col justify-center gap-3 min-[400px]:flex-row">
            <Link to="/category/shop" className="bg-primary px-7 py-4 text-sm font-bold uppercase tracking-wider text-primary-foreground">Shop all</Link>
            <Link to="/" className="border border-border px-7 py-4 text-sm font-bold uppercase tracking-wider hover:border-primary">Homepage</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;

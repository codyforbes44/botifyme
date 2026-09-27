import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Menu, Search, ShoppingBag as BagIcon, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ShoppingBag from "./ShoppingBag";
import Logo from "@/components/Logo";
import { useCartStore } from "@/stores/cartStore";
import { BRAND } from "@/lib/brand";
import { fetchNavCollections } from "@/lib/catalog";

const SearchBox = ({ onSubmitted, autoFocus }: { onSubmitted?: () => void; autoFocus?: boolean }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const [term, setTerm] = useState(pathname === "/search" ? params.get("q") ?? "" : "");

  useEffect(() => {
    if (pathname === "/search") setTerm(params.get("q") ?? "");
  }, [pathname, params]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
    onSubmitted?.();
  };

  return (
    <form role="search" onSubmit={submit} className="flex w-full items-center border border-border bg-surface focus-within:border-primary">
      <label htmlFor={autoFocus ? "search-mobile" : "search-desktop"} className="sr-only">Search products</label>
      <input
        id={autoFocus ? "search-mobile" : "search-desktop"}
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Search products"
        autoFocus={autoFocus}
        className="h-10 w-full min-w-0 bg-transparent px-3 text-sm placeholder:text-muted-foreground focus:outline-none"
      />
      <button type="submit" aria-label="Search" className="flex h-10 w-10 shrink-0 items-center justify-center hover:text-primary">
        <Search size={18} />
      </button>
    </form>
  );
};

const Navigation = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const totalItems = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const { data: collections = [] } = useQuery({
    queryKey: ["nav-collections"],
    queryFn: fetchNavCollections,
    staleTime: 10 * 60 * 1000,
  });

  const links = [{ title: "Shop all", href: "/category/shop" }, ...collections.map((c) => ({ title: c.title, href: `/collections/${c.handle}` }))];
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider transition-colors hover:text-primary ${isActive ? "text-primary" : ""}`;

  return (
    <>
      <div className="bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-[0.18em] text-center py-2 px-4">
        Free shipping over {BRAND.freeShippingThreshold} · 30-day returns
      </div>

      <nav aria-label="Primary navigation" className="border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-8">
          <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
            <Menu size={22} />
          </Button>
          <Logo />

          <div className="hidden min-w-0 flex-1 items-center gap-6 overflow-x-auto lg:flex">
            {links.map((l) => (
              <NavLink key={l.href} to={l.href} className={linkClass}>{l.title}</NavLink>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <div className="hidden w-64 lg:block"><SearchBox /></div>
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex" asChild>
              <Link to="/auth" aria-label="Account"><User size={20} /></Link>
            </Button>
            <Button variant="ghost" size="icon" className="relative" aria-label={`Open cart, ${totalItems} items`} onClick={() => setBagOpen(true)}>
              <BagIcon size={20} />
              {totalItems > 0 && (
                <span aria-live="polite" className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {totalItems}
                </span>
              )}
            </Button>
          </div>
        </div>
      </nav>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="flex w-[88vw] max-w-sm flex-col gap-6 overflow-y-auto border-border bg-surface p-6">
          <SheetHeader className="text-left">
            <SheetTitle className="font-display text-3xl italic">Menu</SheetTitle>
          </SheetHeader>
          <SearchBox onSubmitted={() => setMenuOpen(false)} />
          <div className="divide-y divide-border border-y border-border">
            {links.map((l) => (
              <Link key={l.href} to={l.href} onClick={() => setMenuOpen(false)} className="block py-4 font-display text-2xl uppercase hover:text-primary">
                {l.title}
              </Link>
            ))}
          </div>
          <div className="space-y-3 text-sm font-semibold uppercase tracking-wider">
            <Link to="/auth" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 hover:text-primary"><User size={16} /> Sign in / Account</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)} className="block hover:text-primary">Contact</Link>
            <Link to="/faq" onClick={() => setMenuOpen(false)} className="block hover:text-primary">FAQ</Link>
          </div>
        </SheetContent>
      </Sheet>

      <ShoppingBag isOpen={bagOpen} onClose={() => setBagOpen(false)} onViewFavorites={() => setBagOpen(false)} />
    </>
  );
};

export default Navigation;

import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import ShoppingBag from "./ShoppingBag";
import Logo from "@/components/Logo";
import { useCartStore } from "@/stores/cartStore";
import { BRAND } from "@/lib/brand";
import { DEPARTMENTS } from "@/lib/departments";

const navItems = [
  { name: "New Arrivals", href: "/category/new-in" },
  { name: "Trending", href: "/category/trending-now" },
  { name: "Shop All", href: "/category/shop" },
];

const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShoppingBagOpen, setIsShoppingBagOpen] = useState(false);
  const totalItems = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium tracking-widest uppercase transition-colors hover:text-primary ${isActive ? "text-primary" : ""}`;

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-[0.18em] text-center py-2 px-4">
        Free shipping over {BRAND.freeShippingThreshold} · 30-day returns
      </div>

      <nav aria-label="Primary navigation" className="relative flex min-h-16 items-center justify-between px-4 md:px-8 py-3 border-b border-border bg-background/95">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden -ml-2"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </Button>
          <Logo />
        </div>

        <div className="hidden md:flex gap-8 items-center">
          {navItems.map((item) => (
            <NavLink key={item.href} to={item.href} className={linkClass}>
              {item.name}
            </NavLink>
          ))}
          <div className="relative group">
            <NavLink to="/category/fashion" className={linkClass}>
              <span className="inline-flex items-center gap-1">Fashion <ChevronDown size={14} /></span>
            </NavLink>
            <div className="absolute left-1/2 -translate-x-1/2 top-full pt-4 hidden group-hover:block group-focus-within:block z-50">
              <div className="bg-surface border border-border p-4 grid grid-cols-2 gap-2 w-[min(520px,calc(100vw-2rem))]">
                {DEPARTMENTS.map((d) => (
                  <Link key={d.slug} to={`/category/${d.slug}`} className="flex items-center gap-3 p-2 hover:bg-secondary">
                    <img src={d.image} alt="" loading="lazy" className="w-10 h-12 object-cover" />
                    <span className="text-sm font-bold uppercase tracking-wider">{d.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <Button
            variant="ghost"
            className="px-3"
            aria-label={`Open cart, ${totalItems} items`}
            onClick={() => setIsShoppingBagOpen(true)}
          >
            <span aria-live="polite" className="text-xs uppercase font-bold tracking-wider">Bag ({totalItems})</span>
          </Button>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 max-h-[calc(100vh-5rem)] overflow-y-auto bg-surface border-b border-border z-50 px-6 py-7 space-y-5">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block font-display text-2xl font-bold tracking-tighter uppercase hover:text-primary"
              >
                {item.name}
              </Link>
            ))}
            <details className="group">
              <summary className="font-display text-2xl font-bold tracking-tighter uppercase cursor-pointer list-none flex items-center gap-2">
                Fashion <ChevronDown size={20} className="group-open:rotate-180 transition-transform" />
              </summary>
              <div className="pl-4 pt-3 space-y-3">
                {DEPARTMENTS.map((d) => (
                  <Link key={d.slug} to={`/category/${d.slug}`} onClick={() => setIsMobileMenuOpen(false)} className="block text-base uppercase tracking-wider hover:text-primary">
                    {d.label}
                  </Link>
                ))}
              </div>
            </details>
          </div>
        )}
      </nav>

      <ShoppingBag
        isOpen={isShoppingBagOpen}
        onClose={() => setIsShoppingBagOpen(false)}
        onViewFavorites={() => setIsShoppingBagOpen(false)}
      />
    </>
  );
};

export default Navigation;

import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import ShoppingBag from "./ShoppingBag";
import Logo from "@/components/Logo";
import { useCartStore } from "@/stores/cartStore";
import { BRAND } from "@/lib/brand";

const navItems = [
  { name: "NEW!", href: "/category/new-in" },
  { name: "BRAS", href: "/category/bras" },
  { name: "PANTIES", href: "/category/panties" },
  { name: "SLEEP", href: "/category/sleep" },
  { name: "BEAUTY", href: "/category/beauty" },
  { name: "LINGERIE", href: "/category/lingerie" },
  { name: "CLOTHING", href: "/category/clothing" },
  { name: "ACTIVEWEAR", href: "/category/activewear" },
  { name: "SWIM", href: "/category/swim" },
  { name: "ACCESSORIES", href: "/category/accessories" },
  { name: "BIG FALL SALE", href: "/category/sale", accent: true },
  { name: "GAME DAY", href: "/category/game-day" },
];

const newMenuColumns = [
  {
    title: "ALL NEW ARRIVALS",
    links: [{ name: "All New Arrivals", href: "/category/new-in" }],
  },
  {
    title: "NOW TRENDING",
    links: [
      { name: "The Halloween Edit", href: "/category/costumes" },
      { name: "Bestsellers", href: "/category/shop" },
    ],
  },
  {
    title: "FEATURED",
    links: [{ name: "The Gift Shop", href: "/category/jewelry" }],
  },
];

const subMenus: Record<string, { name: string; href: string }[]> = {
  "/category/clothing": [
    { name: "T-Shirts & Tanks", href: "/category/tees-tanks" },
    { name: "Jumpsuits & Rompers", href: "/category/jumpsuits-rompers" },
    { name: "Socks & Hosiery", href: "/category/socks-hosiery" },
  ],
  "/category/lingerie": [
    { name: "Intimates & Shapewear", href: "/category/intimates" },
  ],
  "/category/swim": [
    { name: "Swimwear & Beachwear", href: "/category/swimwear" },
  ],
  "/category/accessories": [
    { name: "Jewelry", href: "/category/jewelry" },
  ],
};

const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShoppingBagOpen, setIsShoppingBagOpen] = useState(false);
  const totalItems = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-[11px] font-semibold uppercase transition-colors hover:text-primary ${isActive ? "text-primary" : ""}`;

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-[0.18em] text-center py-2 px-4">
        Free shipping over {BRAND.freeShippingThreshold} · 30-day returns
      </div>

      <nav aria-label="Primary navigation" className="relative border-b border-border bg-background/95">
        <div className="flex min-h-16 items-center justify-between px-4 py-3 md:px-8">
          <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden -ml-2"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </Button>
          <Logo />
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
        </div>

        <div className="mx-auto hidden max-w-7xl items-center justify-between gap-3 px-8 pb-4 xl:flex">
          {navItems.map((item) => item.href === "/category/new-in" ? (
            <div key={item.href} className="group relative">
              <NavLink to={item.href} className={linkClass}>
                <span className="inline-flex items-center gap-1">{item.name}<ChevronDown size={13} /></span>
              </NavLink>
              <div className="invisible absolute left-0 top-full z-50 pt-4 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="grid w-[680px] grid-cols-3 gap-10 border border-border bg-surface p-8 shadow-xl">
                  {newMenuColumns.map((column) => (
                    <div key={column.title}>
                      <p className="mb-4 border-b border-border pb-3 text-[10px] font-bold uppercase text-muted-foreground">{column.title}</p>
                      <div className="space-y-3">
                        {column.links.map((link) => (
                          <Link key={link.href + link.name} to={link.href} className="block text-sm font-semibold hover:text-primary">{link.name}</Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : subMenus[item.href] ? (
            <div key={item.href} className="group relative">
              <NavLink
                to={item.href}
                className={(state) => `${linkClass(state)} ${item.accent ? "text-destructive hover:text-destructive/80" : ""}`}
              >
                <span className="inline-flex items-center gap-1">{item.name}<ChevronDown size={13} /></span>
              </NavLink>
              <div className="invisible absolute left-0 top-full z-50 pt-4 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="w-56 border border-border bg-surface p-6 shadow-xl">
                  <div className="space-y-3">
                    {subMenus[item.href].map((link) => (
                      <Link key={link.href} to={link.href} className="block text-sm font-semibold hover:text-primary">{link.name}</Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <NavLink
              key={item.href}
              to={item.href}
              className={(state) => `${linkClass(state)} ${item.accent ? "text-destructive hover:text-destructive/80" : ""}`}
            >
              {item.name}
            </NavLink>
          ))}
        </div>

        {isMobileMenuOpen && (
          <div className="xl:hidden absolute top-full left-0 right-0 max-h-[calc(100svh-5rem)] overflow-y-auto bg-surface border-b border-border z-50 px-6 py-7">
            <details className="group border-b border-border pb-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between font-display text-2xl uppercase">
                New! <ChevronDown size={20} className="transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-4 space-y-5 border-l border-primary pl-4">
                {newMenuColumns.map((column) => (
                  <div key={column.title}>
                    <p className="mb-2 text-[10px] font-bold uppercase text-muted-foreground">{column.title}</p>
                    <div className="space-y-2">
                      {column.links.map((link) => (
                        <Link key={link.href + link.name} to={link.href} onClick={() => setIsMobileMenuOpen(false)} className="block text-sm font-semibold hover:text-primary">
                          {link.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </details>
            <div className="divide-y divide-border">
            {navItems.slice(1).map((item) => subMenus[item.href] ? (
              <details key={item.href} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-display text-2xl uppercase hover:text-primary">
                  {item.name} <ChevronDown size={20} className="transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-3 space-y-2 border-l border-primary pl-4">
                  <Link to={item.href} onClick={() => setIsMobileMenuOpen(false)} className="block text-sm font-semibold hover:text-primary">
                    All {item.name.charAt(0) + item.name.slice(1).toLowerCase()}
                  </Link>
                  {subMenus[item.href].map((link) => (
                    <Link key={link.href} to={link.href} onClick={() => setIsMobileMenuOpen(false)} className="block text-sm font-semibold hover:text-primary">
                      {link.name}
                    </Link>
                  ))}
                </div>
              </details>
            ) : (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block py-4 font-display text-2xl uppercase hover:text-primary ${item.accent ? "text-destructive" : ""}`}
              >
                {item.name}
              </Link>
            ))}
            </div>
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

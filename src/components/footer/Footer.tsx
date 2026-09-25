import { Link } from "react-router-dom";
import Logo from "@/components/Logo";
import NewsletterForm from "@/components/NewsletterForm";
import { BRAND } from "@/lib/brand";

const shopLinks = [
  { label: "Trending Now", to: "/category/trending-now" },
  { label: "New Arrivals", to: "/category/new-in" },
  { label: "Shop All", to: "/category/shop" },
];
const supportLinks = [
  { label: "About", to: "/about" },
  { label: "FAQ", to: "/faq" },
  { label: "Shipping Policy", to: "/shipping-policy" },
  { label: "Returns & Refunds", to: "/refund-policy" },
  { label: "Contact Us", to: "/contact" },
];

const Footer = () => (
  <footer className="border-t border-border px-6 py-20 bg-surface mt-24">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="md:col-span-2">
        <Logo className="h-10" />
        <p className="text-muted-foreground max-w-sm mt-6 mb-8 font-light">{BRAND.tagline}</p>
        <div className="flex gap-6">
          {["Instagram", "TikTok", "YouTube"].map((s) => (
            <a key={s} href="#" className="text-muted-foreground hover:text-foreground transition-colors uppercase text-xs font-bold tracking-widest">
              {s}
            </a>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-8 md:col-span-1">
        <div>
          <h5 className="font-bold uppercase tracking-widest text-xs mb-6">Shop</h5>
          <ul className="space-y-4 text-muted-foreground text-sm">
            {shopLinks.map((l) => (
              <li key={l.to}><Link to={l.to} className="hover:text-primary transition-colors">{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h5 className="font-bold uppercase tracking-widest text-xs mb-6">Support</h5>
          <ul className="space-y-4 text-muted-foreground text-sm">
            {supportLinks.map((l) => (
              <li key={l.to}><Link to={l.to} className="hover:text-primary transition-colors">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div>
        <h5 className="font-bold uppercase tracking-widest text-xs mb-6">Newsletter</h5>
        <p className="text-muted-foreground text-sm mb-4">First dibs on new drops. No spam.</p>
        <NewsletterForm />
      </div>
    </div>
    <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
        © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
      </p>
      <div className="flex gap-8 text-[10px] text-muted-foreground uppercase tracking-widest">
        <Link to="/privacy-policy" className="hover:text-foreground">Privacy</Link>
        <Link to="/terms-of-service" className="hover:text-foreground">Terms</Link>
      </div>
    </div>
  </footer>
);

export default Footer;

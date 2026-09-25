import { Link } from "react-router-dom";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const Logo = ({ className }: { className?: string }) => (
  <Link to="/" aria-label={`${BRAND.name} home`} className={cn("font-display font-bold italic tracking-tighter text-2xl", className)}>
    {BRAND.first}
    <span className="text-primary">{BRAND.second}</span>
  </Link>
);

export default Logo;

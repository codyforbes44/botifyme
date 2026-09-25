import { Link } from "react-router-dom";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import botifyLogo from "@/assets/botify-logo.png";

const Logo = ({ className }: { className?: string }) => (
  <Link
    to="/"
    aria-label={`${BRAND.name} home`}
    className="inline-flex items-center"
  >
    <img
      src={botifyLogo}
      alt={`${BRAND.name}`}
      className={cn("h-8 w-auto", className)}
    />
  </Link>
);

export default Logo;

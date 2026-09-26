import jewelry from "@/assets/dept-jewelry.jpg";
import swimwear from "@/assets/dept-swimwear.jpg";
import intimates from "@/assets/dept-intimates.jpg";
import socks from "@/assets/dept-socks.jpg";
import tees from "@/assets/dept-tees.jpg";
import costumes from "@/assets/dept-costumes.jpg";
import jumpsuits from "@/assets/dept-jumpsuits.jpg";

export interface Department {
  slug: string;
  label: string;
  /** Exact Shopify productType value */
  productType: string;
  blurb: string;
  image: string;
  adult: boolean;
  sized: boolean;
}

export const DEPARTMENTS: Department[] = [
  { slug: "jewelry", label: "Jewelry", productType: "Jewelry", blurb: "Statement pieces that finish the fit.", image: jewelry, adult: false, sized: false },
  { slug: "swimwear", label: "Swimwear & Beachwear", productType: "Swimwear & Beachwear", blurb: "Suits, cover-ups and beach-ready looks.", image: swimwear, adult: false, sized: true },
  { slug: "intimates", label: "Intimates & Shapewear", productType: "Intimates & Shapewear", blurb: "Lingerie and shapewear for every body.", image: intimates, adult: true, sized: true },
  { slug: "socks-hosiery", label: "Socks & Hosiery", productType: "Socks & Hosiery", blurb: "Tights, fishnets and loud socks.", image: socks, adult: false, sized: true },
  { slug: "tees-tanks", label: "T-Shirts & Tanks", productType: "T-Shirts & Tanks", blurb: "Everyday tops with attitude.", image: tees, adult: false, sized: true },
  { slug: "costumes", label: "Costumes & Uniforms", productType: "Costumes & Uniforms", blurb: "Party, festival and role-play looks.", image: costumes, adult: true, sized: true },
  { slug: "jumpsuits-rompers", label: "Jumpsuits & Rompers", productType: "Jumpsuits & Rompers", blurb: "One piece. Done.", image: jumpsuits, adult: false, sized: true },
  { slug: "bras", label: "Bras", productType: "Bras", blurb: "Everyday support and standout silhouettes.", image: intimates, adult: false, sized: true },
  { slug: "panties", label: "Panties", productType: "Panties", blurb: "Fresh fits for every mood.", image: intimates, adult: false, sized: true },
  { slug: "sleep", label: "Sleep", productType: "Sleep", blurb: "Soft layers made for winding down.", image: intimates, adult: false, sized: true },
  { slug: "beauty", label: "Beauty", productType: "Beauty", blurb: "Finishing touches worth the hype.", image: jewelry, adult: false, sized: false },
  { slug: "lingerie", label: "Lingerie", productType: "Lingerie", blurb: "Statement layers with a confident edge.", image: intimates, adult: false, sized: true },
  { slug: "clothing", label: "Clothing", productType: "Clothing", blurb: "Current pieces for every rotation.", image: tees, adult: false, sized: true },
  { slug: "activewear", label: "Activewear", productType: "Activewear", blurb: "Move-ready looks that keep pace.", image: tees, adult: false, sized: true },
  { slug: "swim", label: "Swim", productType: "Swim", blurb: "Poolside shapes made to stand out.", image: swimwear, adult: false, sized: true },
  { slug: "accessories", label: "Accessories", productType: "Accessories", blurb: "The extras that make the whole look.", image: jewelry, adult: false, sized: false },
  { slug: "game-day", label: "Game Day", productType: "Game Day", blurb: "Winning looks for every watch party.", image: jumpsuits, adult: false, sized: true },
];

export const getDepartment = (slug?: string) => DEPARTMENTS.find((d) => d.slug === slug);
export const getDepartmentByType = (type?: string) =>
  DEPARTMENTS.find((d) => d.productType.toLowerCase() === (type ?? "").toLowerCase());
export const FASHION_TYPES = DEPARTMENTS.map((d) => d.productType);

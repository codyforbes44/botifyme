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
  /** Every Shopify productType value belonging to this department */
  matchTypes: string[];
  /** Shopify tags that also belong to this department */
  matchTags: string[];
  /** Title substrings that also belong to this department (matched case-insensitively by Shopify) */
  matchTitleKeywords: string[];
  blurb: string;
  image: string;
  adult: boolean;
  sized: boolean;
}

export const DEPARTMENTS: Department[] = [
  { slug: "jewelry", label: "Jewelry", productType: "Jewelry", matchTypes: ["Jewelry"], matchTags: [], blurb: "Statement pieces that finish the fit.", image: jewelry, adult: false, sized: false },
  { slug: "swimwear", label: "Swimwear & Beachwear", productType: "Swimwear & Beachwear", matchTypes: ["Swimwear & Beachwear"], matchTags: [], blurb: "Suits, cover-ups and beach-ready looks.", image: swimwear, adult: false, sized: true },
  { slug: "intimates", label: "Intimates & Shapewear", productType: "Intimates & Shapewear", matchTypes: ["Intimates & Shapewear"], matchTags: [], blurb: "Lingerie and shapewear for every body.", image: intimates, adult: true, sized: true },
  { slug: "socks-hosiery", label: "Socks & Hosiery", productType: "Socks & Hosiery", matchTypes: ["Socks & Hosiery"], matchTags: [], blurb: "Tights, fishnets and loud socks.", image: socks, adult: false, sized: true },
  { slug: "tees-tanks", label: "T-Shirts & Tanks", productType: "T-Shirts & Tanks", matchTypes: ["T-Shirts & Tanks"], matchTags: [], blurb: "Everyday tops with attitude.", image: tees, adult: false, sized: true },
  { slug: "costumes", label: "Costumes & Uniforms", productType: "Costumes & Uniforms", matchTypes: ["Costumes & Uniforms"], matchTags: [], blurb: "Party, festival and role-play looks.", image: costumes, adult: true, sized: true },
  { slug: "jumpsuits-rompers", label: "Jumpsuits & Rompers", productType: "Jumpsuits & Rompers", matchTypes: ["Jumpsuits & Rompers"], matchTags: [], blurb: "One piece. Done.", image: jumpsuits, adult: false, sized: true },
  { slug: "bras", label: "Bras", productType: "Bras", matchTypes: ["Bras"], matchTags: [], blurb: "Everyday support and standout silhouettes.", image: intimates, adult: false, sized: true },
  { slug: "panties", label: "Panties", productType: "Panties", matchTypes: ["Panties"], matchTags: [], blurb: "Fresh fits for every mood.", image: intimates, adult: false, sized: true },
  { slug: "sleep", label: "Sleep", productType: "Sleep", matchTypes: ["Sleep"], matchTags: [], blurb: "Soft layers made for winding down.", image: intimates, adult: false, sized: true },
  { slug: "beauty", label: "Beauty", productType: "Beauty", matchTypes: ["Beauty"], matchTags: [], blurb: "Finishing touches worth the hype.", image: jewelry, adult: false, sized: false },
  { slug: "lingerie", label: "Lingerie", productType: "Lingerie", matchTypes: ["Lingerie", "Intimates & Shapewear"], matchTags: [], blurb: "Statement layers with a confident edge.", image: intimates, adult: false, sized: true },
  { slug: "clothing", label: "Clothing", productType: "Clothing", matchTypes: ["Clothing", "T-Shirts & Tanks", "Jumpsuits & Rompers", "Socks & Hosiery"], matchTags: ["Clothing"], blurb: "Current pieces for every rotation.", image: tees, adult: false, sized: true },
  { slug: "activewear", label: "Activewear", productType: "Activewear", matchTypes: ["Activewear"], matchTags: [], blurb: "Move-ready looks that keep pace.", image: tees, adult: false, sized: true },
  { slug: "swim", label: "Swim", productType: "Swim", matchTypes: ["Swim", "Swimwear & Beachwear"], matchTags: ["Swim"], blurb: "Poolside shapes made to stand out.", image: swimwear, adult: false, sized: true },
  { slug: "accessories", label: "Accessories", productType: "Accessories", matchTypes: ["Accessories", "Jewelry"], matchTags: [], blurb: "The extras that make the whole look.", image: jewelry, adult: false, sized: false },
  { slug: "game-day", label: "Game Day", productType: "Game Day", matchTypes: ["Game Day"], matchTags: ["Game Day"], blurb: "Winning looks for every watch party.", image: jumpsuits, adult: false, sized: true },
];

export const getDepartment = (slug?: string) => DEPARTMENTS.find((d) => d.slug === slug);
export const getDepartmentByType = (type?: string) =>
  DEPARTMENTS.find((d) => d.productType.toLowerCase() === (type ?? "").toLowerCase());
export const FASHION_TYPES = DEPARTMENTS.map((d) => d.productType);

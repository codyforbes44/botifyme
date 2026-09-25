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
];

export const getDepartment = (slug?: string) => DEPARTMENTS.find((d) => d.slug === slug);
export const getDepartmentByType = (type?: string) =>
  DEPARTMENTS.find((d) => d.productType.toLowerCase() === (type ?? "").toLowerCase());
export const FASHION_TYPES = DEPARTMENTS.map((d) => d.productType);

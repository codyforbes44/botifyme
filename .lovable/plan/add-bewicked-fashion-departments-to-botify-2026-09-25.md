# Add BeWicked fashion departments to BOTIFY

Keep the BOTIFY dark look (black, lime, cyan) and trending gadgets, and add a fashion side for BeWicked products. Some changes make it feel more like a boutique.

## Departments (7)
Jewelry, Swimwear & Beachwear, Intimates & Shapewear, Socks & Hosiery, T-Shirts & Tanks, Costumes & Uniforms, Jumpsuits & Rompers. (Socks & Hosiery was listed twice. It will appear only once.)

## What changes
- **Menu:** a new "Fashion" dropdown lists all 7 departments, each with a small picture. On phones they appear as a list you can expand. "Gadgets / Trending" stays.
- **Home page:** the gadget area stays at the top. Below it, a new "Shop Fashion" grid shows 7 department tiles with lifestyle photos. Then a "New in Fashion" row shows the newest products. The AI finder box stays.
- **Department pages:** each department gets a large banner with a photo, a title and a one-line description. The product grid shows taller fashion-style photos. There are filters for size and color, which only appear when products have them.
- **Product page:** size and color choices appear as buttons that show when an item is sold out. There's a size guide link for clothing departments and a "Material & care" section.
- **18+ notice:** the first time someone opens Intimates & Shapewear or Costumes & Uniforms, they're asked "Are you 18 or older?" Their answer is remembered on that device. If they say no, they're sent back to the home page.
- **AI finder:** it also suggests fashion items, and its example searches include a clothing search.
- **Size guide page:** the old jewelry size guide is rewritten as a general BOTIFY size guide that covers clothing and rings.

## What you'll need to do
- Add BeWicked products in Shopify and set each one's product type to one of the 7 departments. I can also do this through your draft approval page.
- Give me the real size charts from BeWicked. Until you do, the size guide will say "Coming soon" and show no made-up numbers.

## Technical details
- Departments go in `src/lib/departments.ts` (slug, label, Shopify productType, blurb, image, `adult` flag, `sized` flag). The menu, home page, Category page and age check all read from it.
- Category filtering stays `product_type:<Label>`. Map slug to exact productType string.
- Variants: extend PRODUCT_FIELDS to fetch `options` and all variants (selectedOptions, availableForSale). ProductInfo gets option pickers and the chosen variant goes to the cart. The size/color filter runs on the loaded list in the browser.
- AgeGate component: a Dialog with localStorage `botify-age-ok`, placed around Category when `dept.adult` is true.
- Generate 7 department images plus 1 fashion hero image in `src/assets/` using the dark lime/cyan style. Only use semantic tokens.
- Add the `sized`/`adult` flags to the listing-intake product_type list so drafts are sorted into the right department.

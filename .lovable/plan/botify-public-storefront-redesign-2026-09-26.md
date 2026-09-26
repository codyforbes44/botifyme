# BOTIFY public storefront redesign

## Goal
Refactor every public storefront page into a cohesive, mobile-first magazine shop using the selected **Obsidian Neo-Gothic Editorial** direction.

The result will keep BOTIFY recognizable and truthful: dramatic editorial composition, real catalog imagery, strong product discovery, and fast mobile shopping without fabricated ratings, discounts, scarcity, certifications, or delivery claims.

## Visual direction
- Use the chosen prototype’s asymmetrical editorial composition, oversized serif moments, image-led storytelling, sharp dividers, and restrained motion.
- Apply the locked **Night Market** palette: near-black `#080808`, soft white `#F7F7F2`, vivid orange `#FF6B35`, and acid lime `#A3E635`.
- Use **Instrument Serif** for editorial headings and **Work Sans** for navigation, controls, product information, and body copy.
- Keep square corners and crisp borders; avoid glow-orb decoration, glass cards, nested cards, and generic app styling.
- Preserve the official BOTIFY logo and existing product/Halloween imagery.

## Storewide foundation
- Rebuild the shared color, typography, spacing, focus, and motion tokens around the selected direction.
- Add a keyboard skip link, strong focus states, reduced-motion behavior, and reliable touch targets.
- Refine the announcement/navigation area for small screens, retain all current destinations, and make cart count updates accessible.
- Restyle the cart drawer for clearer hierarchy and change Shopify checkout to same-window navigation so mobile browsers cannot block it.
- Unify the footer, keep its working links and newsletter, and improve mobile grouping and scanning.

## Homepage
- Recompose the existing Halloween campaign hero in the selected editorial structure while preserving its approved headline, subhead, buttons, and factual trust statements.
- Keep the Halloween CTA and all existing commerce sections, but present them as magazine-style bands with clearer pacing and mobile hierarchy.
- Rework featured products and fashion departments into intentional editorial grids that collapse cleanly to one or two columns on small screens.
- Preserve all product queries, links, and approved copy.

## Category and collection pages
- Create a consistent editorial category header for Shop, Trending, New In, Fashion, and every valid department.
- Remove the unused jewelry-template filter drawer; keep sorting and the real size/color filters already driven by Shopify product options.
- Make filters horizontally scrollable or wrap safely on phones, with selected states announced accessibly.
- Use a stable mobile-first product grid with readable titles and prices, plus polished loading and truthful empty states.
- Preserve unknown-category routing to the real 404 page and keep adult-category gating intact.

## Product pages
- Refine the gallery, product information, variants, quantity controls, descriptions, and recommendations into a focused editorial buying flow.
- Improve mobile image navigation and add a persistent mobile add-to-bag action without obscuring content.
- Make sold-out and selected variant states understandable without relying on color alone.
- Preserve Shopify product, cart, pricing, inventory, and checkout behavior.

## Informational pages
- Restyle About, FAQ, Contact, policy pages, the hidden Finder coming-soon page, and 404 using the same editorial system.
- Keep every existing factual statement and contact method unchanged.
- Give the 404 page the normal BOTIFY header/footer and useful links back to shopping.
- Keep `/find` registered but hidden from navigation and promotional entry points.

## Responsive and quality verification
- Check homepage, one standard category, one fashion/adult category, a product page, cart, About, FAQ, Contact, a policy page, Finder, and 404 at mobile and desktop sizes.
- Confirm no clipping, overlap, horizontal page scroll, broken controls, or unreadable text.
- Confirm Shopify data loading, variant selection, add-to-bag, cart updates, and checkout handoff still work.
- Confirm valid empty states and unknown-category 404 behavior.
- Run the project’s normal checks and resolve preview errors before completion.

## Technical notes
- Changes stay within presentation and existing storefront interaction code; no database schema, Shopify credential, product data, admin, or AI backend changes.
- Existing shared components and centralized `BRAND`/`DEPARTMENTS` data remain authoritative.
- The obsolete status-bar implementation will be removed rather than reintroduced with contradictory claims.
- The selected visual direction becomes the public storefront standard and will be recorded as the project’s design architecture decision.

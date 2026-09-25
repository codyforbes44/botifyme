# Phase 1: Move the store onto Shopify

## Step 1 — Create a new Shopify store
- Connect a new Shopify development store. Building on it is free.
- Claim it within 30 days to keep it. Claiming starts a 120-day free trial, and you need a paid plan after the trial to sell.
- Shopify Payments is turned on in Shopify's own settings after you claim the store. I'll walk you through it.

## Step 2 — Shopify runs products, cart and checkout
- The product lists, product pages and "You might also like" sections pull from Shopify instead of the current database.
- A working shopping bag, with checkout handled by Shopify's secure checkout page.
- Only published products appear on the site. Drafts stay hidden until you approve them, which is the step your Make flow will use later.
- The 24 sample products stay in the old database and won't be shown.

## Step 3 — Product page layout (same for every listing)
- A crossed-out "was" price above the real price.
- A gallery built for 4 or more images: hero, lifestyle, size/scale, and close-up.
- A fixed description layout: one-line hook, 3 benefit bullets, specs, and "What's in the box".
- Real stock only, with no fake "only 3 left" counters.
- A reviews spot kept ready on every product page (see Apps below).
- Each page gets its own search title and description from the product's search settings in Shopify.

## Step 4 — "Trending Now" collection
- A Trending Now page, linked from the menu, showing every product tagged into that collection.

## Step 5 — Policy and contact pages
- Refund, shipping, privacy and terms pages, all linked from the footer.
- A Contact page with your real email address. I need you to give me that address.
- I'll write starter wording for the policies. Please review it before launch.

## Apps (you install these in Shopify)
- Judge.me reviews: you install it in Shopify. I'll show its star rating and reviews in the reviews spot on each product page.
- Shopify Email: runs inside Shopify (abandoned-cart emails and your mailing list). Nothing is needed on the site except a newsletter signup box that feeds it.

## Your per-listing checklist (done in Shopify)
Title with the key benefit, 4+ images, the description layout above, compare-at price, SKU and shipping weight, tags plus the Trending Now collection, clean web address, and search title and description.

## Technical details
- Enable the Shopify integration (new store) and replace `src/lib/products.ts` fetchers with Storefront API queries (products, productByHandle, collection "trending-now").
- Product routes switch from UUID to Shopify handle (`/product/:handle`).
- Cart: Shopify Cart API, with the checkout redirect to `checkoutUrl`. The mock cart in Navigation is removed.
- compareAtPrice comes from the variant. The description layout reads structured metafields (hook, benefits, specs, in_box), with fallback to descriptionHtml.
- Judge.me: a widget placeholder keyed by product id, and the Judge.me public script loaded once they install the app.
- The old DB product tables are left in place but unused.

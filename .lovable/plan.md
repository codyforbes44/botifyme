# Shopify integration review and fix-up

## What I checked (just now)

- **Storefront connection — working.** The public storefront token in `src/lib/shopify.ts` powers the shop: catalog, navigation categories, search, product pages and checkout all load live data from shopbotify.myshopify.com. No action needed.
- **Admin connection — broken.** I retested the saved `SHOPIFY_ADMIN_API_TOKEN` through the live order-lookup function: Shopify still rejects it (the call returns "shopify_unavailable"). This one stale token is the single cause behind every "Unavailable" box and failing admin action.
- **Connector-managed token — pointing at the wrong store.** The Shopify connector keeps grabbing the template store instead of shopbotify, because it follows whichever Shopify account the browser is signed into.
- **Code — healthy.** All the backend functions (listing-intake, listing-admin, ops-admin, order-lookup) are correctly written and already prefer the owner-issued token. The storefront fallback in the admin Catalog works. Nothing in the code needs rewriting.
- **Missing keys.** Still unset: `LISTING_INTAKE_SECRET` (so the Make.com draft-listing loop can't call in), `SLACK_BOT_TOKEN`, and the five intake keys for the outside systems (Trendspotter, GB, Muse, restock job, Slack watch).

## What this means in plain terms

Everything shoppers see works. Everything that needs Shopify's private admin access — orders and sales numbers, duplicate checks, "Send to listing", the real order number on the thank-you page, draft listings from Make.com — is blocked by one dead token plus a connector pointed at the wrong store.

## Plan

1. **Reconnect the Shopify connector to shopbotify.** You fully log out of Shopify (including admin.shopify.com), sign in with the exact email that owns shopbotify.myshopify.com, then tell me "connect shopbotify" and I open the reconnect card.
2. **Save a fresh admin token.** In Shopify admin: Settings → Apps and sales channels → Develop apps → your app → API credentials. Confirm the scopes `read_products`, `write_products`, `read_orders`, `read_inventory` are ticked, reveal the token, and paste it into the secure form I open (`SHOPIFY_ADMIN_API_TOKEN`).
3. **Redeploy the functions** (order-lookup, ops-admin, listing-admin, listing-intake) so they pick up the new token, then verify: order-lookup returns a real answer, and the admin Overview shows live orders/sales.
4. **Set the remaining keys.** I generate the five intake keys and `LISTING_INTAKE_SECRET` (you paste them into the outside systems / Make.com), and you add `SLACK_BOT_TOKEN` from your Slack app.
5. **End-to-end proof.** Run the blocked admin walkthrough: duplicate check on the test pick → send to listing → product goes Active on Shopify → activity log entry → live orders/sales on the Overview.

## Not changing

- The storefront token, public shop pages, products, prices, and checkout — all verified working.
- No code rewrites; the functions are correct as built.

## Technical details

- Token lookup order in every function: `SHOPIFY_ADMIN_API_TOKEN` first, connector-managed `SHOPIFY_ACCESS_TOKEN` as fallback — so once either source is healthy, everything unblocks without code changes.
- Edge functions only see secret changes after a redeploy; step 3 handles that.
- Verification uses the live order-lookup endpoint (dummy cart token: a healthy token returns `{"order": null}`, a dead one returns 502).

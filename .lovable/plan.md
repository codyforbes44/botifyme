# Fix the Shopify Admin connection and finish the admin walkthrough

## Current state (verified just now)
- **Storefront token works.** The public token in `src/lib/shopify.ts` (2025-07 API) returns live data from shopbotify.myshopify.com — products load on the site and in the admin fallback. No change needed.
- **Admin token is stale.** `SHOPIFY_ACCESS_TOKEN` is a connector-managed secret (the values cannot be edited with secrets tools, and Shopify does not allow manual token entry). Edge functions (`_shared/shopify-admin.ts`, `ops-admin`) read it from the environment, so Duplicate check, Send to listing, and the orders/sales boxes all fail with "Invalid API key or access token".
- The blocked walkthrough: test pick "LED Galaxy Star Projector" is GB-approved and waiting on the working admin connection.

## Plan

1. **Reconnect the Shopify connection** — open the Shopify reconnect card (`shopify--connect_shopify_account`). The user signs in to their Shopify account; the integration refreshes the managed admin token. This is the only supported way to update it (no UI, no secrets-tool path exists for connector-managed values).

2. **Verify the admin token is live** — call the deployed `ops-admin` overview action (or an equivalent adminGql query through the function) and confirm it returns real Shopify admin data: active product count, orders, sales. Also confirm the Overview page shows numbers instead of "Unavailable".

3. **Finish the walkthrough end-to-end** (the original request):
   - Sign in as the test admin at /admin.
   - In Picks: run Duplicate check on the GB-approved test pick.
   - Send to listing → confirm the product is created and published (Active) on Shopify.
   - Verify ground truth in the activity log, and confirm the product appears via Shopify product lookup.
   - Refresh /admin Overview to show live orders/sales.

4. **Report back** — tell the user what now works, and note the test pick / test admin account are still real entries (offer cleanup as an optional follow-up).

## Not changing
- No product, price, tag, or Shopify store-data changes beyond the single test pick the walkthrough creates.
- No styling, banners, nav, checkout, or page changes.
- The storefront token stays exactly as is — it is verified working.

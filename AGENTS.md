# Project Notes

## Backend
- This project uses Lovable Cloud (Supabase) for database, auth, storage, and edge functions.
- Supabase client: `import { supabase } from "@/integrations/supabase/client"`. Never edit auto-gen client/types.

## Database schema (public)
- `categories` (id, name, slug, sort_order) — public read for anon+authenticated.
- `products` (id, name, slug, category_id, price, currency, image_url, lifestyle_image_url, material, dimensions, weight, editor_notes, description, is_new, status, sort_order) — public read of `status='active'` rows; writes via service_role/admin only.
- `user_roles` + `public.has_role(user_id, role)` security-definer function for admin checks.
- `profiles`, `favorites`, `cart_items`, `orders`, `order_items` — user-scoped, RLS keyed on `auth.uid()`.
- Product images are stored as filenames in `image_url`/`lifestyle_image_url` and resolved to bundled assets via `src/lib/products.ts` `resolveImage()`.

## Data access
- All product fetching goes through `src/lib/products.ts` (`fetchProducts`, `fetchProductById`, `fetchProductBySlug`, `formatPrice`, `resolveImage`).
- Categories are resolved by slug to an id before filtering products (avoids PostgREST nested-filter alias issues).
- Lists are loaded with `@tanstack/react-query`; sort state lives in the Category page and is passed to `FilterSortBar` and `ProductGrid`.

- Product catalog, cart and checkout come from Shopify Storefront API (src/lib/shopify.ts, src/lib/products.ts, src/stores/cartStore.ts); old DB product tables are unused. Why: Shopify Payments/apps plan.
- Listing template fields read from Shopify metafields custom.hook/benefits/specs/in_box; category = productType; "Trending Now" = collection handle trending-now. Why: same skeleton every listing.
- AI product finder (HIDDEN — coming soon): /find shows a coming-soon state; all entry points removed. recommend-products edge fn exists but is uncalled (storefront token 401). Why: broken, hidden rather than fixed.
- Public UI uses centralized Night Market tokens, Instrument Serif/Work Sans, and square geometry. Why: one cohesive mobile-first editorial storefront.
- Listing loop: Make POSTs scout JSON to edge function listing-intake (header x-intake-secret = LISTING_INTAKE_SECRET) which creates a Shopify DRAFT via Admin API; admins approve at /admin/listings via edge function listing-admin (has_role admin). Why: nothing goes live without owner approval.
- Fashion departments (BeWicked) live in src/lib/departments.ts (slug → exact Shopify productType, adult/sized flags); menu, home, Category, AgeGate read from it. Why: one list drives all department UI.
- Ops command center: /admin/* (AdminLayout) reads ops tables directly (admin-only SELECT RLS); all writes go through edge fn ops-admin (has_role admin, audited to append-only activity_log). Outside systems (Trendspotter/GB/Muse, CJ restock job, Slack watch) report via ops-intake, HMAC-signed with OPS_SECRET_<SOURCE>, idempotency_key required. Why: external jobs stay outside; dashboard never fakes state; controls only record requests.

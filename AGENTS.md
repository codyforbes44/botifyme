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
- AI product finder: /find page calls edge function recommend-products, which loads the Shopify catalog server-side and asks openai/gpt-6-astra (Responses API) for up to 4 valid handles. Why: keeps AI key server-side and prevents made-up products.
- Brand identity lives in src/lib/brand.ts and the dark lime/cyan theme tokens in src/index.css; components use tokens only. Why: one place to rename/retheme the store.
- Listing loop: Make POSTs scout JSON to edge function listing-intake (header x-intake-secret = LISTING_INTAKE_SECRET) which creates a Shopify DRAFT via Admin API; admins approve at /admin/listings via edge function listing-admin (has_role admin). Why: nothing goes live without owner approval.
- Fashion departments (BeWicked) live in src/lib/departments.ts (slug → exact Shopify productType, adult/sized flags); menu, home, Category, AgeGate read from it. Why: one list drives all department UI.

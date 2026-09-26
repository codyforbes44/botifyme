# Restructure BOTIFY navigation and department taxonomy

## Changes
- Add the 10 authorized departments to the existing seven, reusing only current department photography.
- Make New! load every published product newest-first, and add a Big Fall Sale view containing only genuine compare-at markdowns.
- Add the new category titles and register Sale as a valid category without changing existing category behavior.
- Replace the desktop and mobile navigation with the requested 12-item order, including the New! three-column desktop menu and expandable mobile links.
- Preserve the finished editorial styling, Halloween hero/banner, homepage product areas, cart, and all Shopify settings.
- Keep the homepage department grid data-driven and adjust its layout only if needed for the larger set.

## Verification
- Confirm the app builds successfully.
- Check the homepage, desktop navigation, mobile menu, New!, Sale, and a new department page in the running preview.
- Do not publish.

## Technical details
- Sale will request up to 100 products from Shopify sorted by creation date descending, then filter in the browser to products whose compare-at price is numerically greater than their current price.
- New! will override the selected sort with `CREATED_AT` descending and will no longer use the `new` tag.

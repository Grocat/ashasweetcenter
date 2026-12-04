# Asha Sweet Center storefront

Open the root `index.html` for the approved homepage and connected storefront. The project uses HTML, CSS, vanilla JavaScript and the homepage’s bundled Montserrat, Playfair Display and Font Awesome files.

| Page | Entry point |
| --- | --- |
| Our Story | `about.html` |
| Collections | `collections.html` |
| All products | `collection-detail.html?category=all` |
| Collection detail | `collection-detail.html?category=sweets` |
| Shop All | `products.html` |
| Product detail | `product-detail.html?product=cashew-burfi` |
| Customer login demo | `login.html` |

## Run or host the project

Serve the project directory with any static HTTP server. For example, run `python -m http.server 8000` from this directory, then open `http://localhost:8000/`. For GitHub Pages, place the contents of this directory at the root of the existing repository’s publishing source. All project links are relative and there is no build step. The existing `home-1/`, `home-2/` and `home-3/` folders remain available as homepage concepts.

## Catalogue and shopping

- `js/product-data.js` and `js/collection-data.js` contain a 4 December 2026 snapshot of Asha’s public Shopify catalogue. The dataset includes 103 products and 42 populated collections. Each entry has its official source URL. Product and collection photography is bundled as WebP, with sources retained in the data. Existing homepage photography remains on its original URLs.
- The cart and wishlist are stored in the current browser. The official purchase link passes variant IDs and quantities to Asha’s Shopify cart. The official store determines current prices, stock and delivery. The PIN form validates format only.
- The sign-in form is a front-end demonstration. Passwords are never sent or stored. Asha’s hosted account page handles account access, recovery and registration.
- Product attributes appear when verified in the published catalogue or product pages. Missing ratings, nutrition, allergen declarations, storage details and shelf life are left out. The query-string product and collection detail templates use `noindex,follow` pending production SEO pages.

## Verification

Tested the homepage and all six inner pages at 1920, 1440, 1280, 1024, 768, 480, 390 and 320 pixels. Browser checks covered search, filtering, variant pricing, image gallery, quantity changes, cart persistence, wishlist, PIN format validation and the login demo. Real purchases and authentication take place on Asha’s official store.

The editorial refresh was checked at all eight widths on Our Story, All Collections, the collection catalogue, Shop All and Product Detail. The browse-to-cart flow was tested from Our Story through All Collections and All Products.

## Product reviews and team photographs

Product ratings and short review excerpts were sourced from the public product review widgets on Asha Sweet Center’s official store on 4 December 2026. The local storefront uses a snapshot. Review reading and submission continue on the official product page. PIN code validation remains on the homepage.

The About Us team section uses Asha’s archival photograph and an attributed photograph of Mayur N Garg from the ET HospitalityWorld profile linked on the page.

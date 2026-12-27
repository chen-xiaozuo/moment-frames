# 印象画框 — Custom Photo Frames (static demo storefront)

A responsive, multi-page storefront for a made-to-order photo frame business. Built as a static site: no build step, no backend, no dependencies to install.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Hero, trust bar, finish categories, featured frames, process, teaser, reviews, FAQ, newsletter |
| `frames.html` | Collection with finish/style filters, sorting, empty state, deep links (`?finish=wood`) |
| `customize.html` | Configurator: photo upload (drag/drop, client-side resize), style, material, size, mat, glazing, live preview, price breakdown, add to cart |
| `cart.html` | Line items, quantity controls, remove, subtotal/shipping/total, free-shipping progress |
| `checkout.html` | Address, shipping method, payment form with validation and Luhn check, demo order confirmation |
| `policy.html` | Shipping, returns, size guide table, privacy, contact |

## Run locally

```bash
cd moment-frames
python3 -m http.server 8000
```

Open http://localhost:8000

Any static file server works (nginx, `npx serve`, Netlify/Vercel/GitHub Pages). No build step.

## How it works

- **Catalog and pricing** live in `assets/js/data.js`. Sizes, materials, styles, mats, glazing, and `priceFor()` are the single source of truth. Product cards, the collection page, and the configurator all read from it.
- **Cart** is stored in `localStorage` (`moment_cart_v1`). Adding an item from the configurator stores the chosen config, price, and an optional compressed photo (re-encoded to JPEG, max 1400px, via canvas). Clearing/quantity changes update every cart badge.
- **Checkout** is a client-side demo. It validates required fields, email format, card length/Luhn, expiry, and CVC, then shows a confirmation and clears the cart. No network requests are made and no payment is processed.
- **Custom photos** never leave the browser in this demo (they are read as data URLs and optionally stored in the cart). A live store would upload to a secure backend and store the asset.

## Catalogue

The 28 products come from `印象画框图册.pdf` (56 pages). Each product keeps its catalogue model, uses a photo extracted from the catalogue, and is listed with its frame-book size converted from centimetres to inches to one decimal. `data.js` defines 26 sizes — 5 standard plus 21 catalogue sizes — and the configurator’s size dropdown lists all of them, preselecting the size for each product.

## Customize

- Brand and palette: `assets/css/styles.css` (`:root` variables — `--ink`, `--paper`, `--accent`, fonts).
- Product copy and prices: `assets/js/data.js` (`products`, `SIZES`, `MATERIALS`, `STYLES`, `MATS`, `GLASS`).
- Layout: the pages are plain semantic HTML; reusable header/footer markup is repeated per page (no build-time templating).
- Fonts load from Google Fonts; system serif/sans fallbacks are included.

## Before going live

1. **Payments:** connect a real provider (Stripe Checkout / Shopify Payments) and move the form to a hosted or server-side checkout. Never handle card data yourself.
2. **Fulfillment:** connect the order to production/printing and a shipping carrier; add tax, duties, and real shipping rates.
3. **Images:** the current catalogue photos were extracted from the supplied PDF; replace them with final product photography and contracted customer shots before launch.
4. **Legal:** add real terms, privacy, shipping, and refund policies for your jurisdiction; the current text is generic sample copy.
5. **Discovery:** add a domain/HTTPS, Open Graph images, structured data (Product/Organization), analytics, and accessibility/performance passes.
6. **Storage:** for real orders, store customer images in object storage with access controls, and set retention/deletion rules.

## Notes

- Reviews are fictional sample content; the checkout is a simulation and takes no payment.
- The cart is per-browser; there is no account, login, or server-side cart.
- Some links deep-link to filters (`frames.html?finish=wood`) and product presets (`customize.html?id=...`).
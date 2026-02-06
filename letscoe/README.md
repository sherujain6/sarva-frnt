# Sarvaa - Silver Jewellery Ecommerce (React + Vite)

This project is a production-ready, online-only storefront for Sarvaa. It includes a landing page, shop catalog with filters, product detail pages, and a video lookbook. The catalog is generated from your local image/video folders and mapped to prices using the `img1`, `img2`, ... key system.

## Quick Start

```bash
cd /home/khushjain/website/letscoe
npm install
npm run dev
```

If `npm install` fails due to root-owned files from earlier runs:

```bash
sudo rm -rf /home/khushjain/website/letscoe/node_modules /home/khushjain/website/letscoe/package-lock.json
cd /home/khushjain/website/letscoe
npm install
npm run dev
```

## Pages And Routing

Routing is handled by `react-router-dom`.

- Home: `src/pages/Home.jsx`
- Shop (filters + catalog grid): `src/pages/Shop.jsx`
- Product detail: `src/pages/Product.jsx`
- Lookbook (video gallery): `src/pages/Lookbook.jsx`
- 404 fallback: `src/pages/NotFound.jsx`

Routes are defined in `src/App.jsx` and wrapped with `BrowserRouter` in `src/main.jsx`.

## Data Source (Catalog + Pricing)

The entire product catalog is defined in:

- `src/data/catalog.js`

This file contains:

- `categories`: category cards (Bracelets, Kada, Necklaces, Pendants, Pendant Sets, Tops)
- `products`: the full product list
- `lookbookVideos`: videos used on Home and Lookbook
- `editorialTiles`, `testimonials`, `onlinePerks`

Each product includes:

- `key`: `img1`, `img2`, ... (unique key per image)
- `priceValue`: numeric price (alternates `3000` and `4500`)
- `price`: formatted string (e.g., `INR 3,000`)
- `category`: used for Shop filter segregation
- `image`, `gallery`: paths to your local assets

A direct key -> price map is generated in:

- `src/data/priceMap.js`

Example:

- `img1` -> `3000`
- `img2` -> `4500`

## Asset Mapping (Your Folders)

Your original folders are used as the source of truth:

- `/home/khushjain/website/Bracelet`
- `/home/khushjain/website/Kada`
- `/home/khushjain/website/Necklace`
- `/home/khushjain/website/Pendant`
- `/home/khushjain/website/Pendants with tops`
- `/home/khushjain/website/Tops`

All assets were copied into the project here:

- `public/media/library/bracelets/*`
- `public/media/library/kada/*`
- `public/media/library/necklaces/*`
- `public/media/library/pendants/*`
- `public/media/library/pendant-sets/*`
- `public/media/library/tops/*`
- `public/media/library/videos/*`

The catalog uses these library paths directly, so your images are live in the UI.

## Curated Media Used In Hero And Editorial

The hero section and editorial tiles use specific assets in `public/media`:

- `public/media/hero/hero-video.mp4`
- `public/media/hero/hero-poster.jpg`
- `public/media/editorial/editorial-01.jpg`
- `public/media/editorial/editorial-02.jpg`
- `public/media/editorial/editorial-03.jpg`

You can replace those files with your own, using the same filenames.

## UI Structure And Styling

- Global styles: `src/index.css`
- Page styles: `src/App.css`
- Layout wrapper: `src/components/Layout.jsx`
- Image fallback helper: `src/components/ImageWithFallback.jsx`

## Shop Filter Segregation

The Shop page filters by `category` field in each product. Current categories are:

- bracelets
- kada
- necklaces
- pendants
- pendant-sets
- tops

If you add a new category, update `categories` and the `category` field in the product entries.

## How Products Are Named

Products are auto-generated from filenames and assigned:

- `key`: `img1`, `img2`, ... sequential
- `price`: alternating `3000` and `4500`
- `name`: based on category + index

If you want custom names, SKUs, or pricing, you can edit `src/data/catalog.js` directly or ask me to automate a new mapping.

## Troubleshooting

- If Vite cannot find `react-router-dom`, run `npm install` again.
- If videos are too large and slow, consider compressing them or replacing with smaller versions.

---

If this README looks good, tell me the future scope you want to discuss first and I will map out a plan and cost/effort tradeoffs.

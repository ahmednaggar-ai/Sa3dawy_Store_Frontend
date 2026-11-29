# Sa3dawy Store: Redesign

Next.js 16 (React 19, App Router) storefront with server-side rendering, using the real product catalogue,
images and logo from [sa3dawystore.com](https://sa3dawystore.com).

## Run

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Product data

Products are imported from the live Shopify store into `lib/catalog.json`:

```bash
npm run import          # download any missing collections, then rebuild lib/catalog.json
npm run import:build    # only rebuild lib/catalog.json from the downloaded files in data/raw
```

- The store rate-limits hard, so the import fetches one collection about every 70 seconds and can take ~35 minutes.
  It resumes where it stopped. Delete `data/raw/<collection>.json` to re-download one collection.
- Which Shopify collections map to which site section (Helmets, Safety Gear, Parts, Accessories, Apparel) is set in
  `GROUPS` at the top of `scripts/import-sa3dawy.mjs`.
- The import cleans titles: the store code (`CODE:2510274`, `CO : 454832` ...) becomes a separate `code` field
  (searchable), and the brand is detected from the title since every product's Shopify vendor is the store itself.
- All images (Shopify products, sa3dawy.com showroom photos, Unsplash) go through Next's built-in image optimizer:
  resized to the displayed size, converted to AVIF/WebP and cached. Allowed hosts are in `next.config.ts`.
- Long term, `lib/data.ts` can call the Shopify Storefront API directly instead of reading the JSON file.
  Every page goes through the functions in that file.

## Showroom data

The showroom (categories and vehicles) is imported from [sa3dawy.com/motorcycles](https://sa3dawy.com/motorcycles)
into `lib/showroom.json`, keeping the same categories:

```bash
npm run import:showroom   # fetch new bike pages (cached in data/raw/showroom), then rebuild lib/showroom.json
```

To pick up bikes that were edited on the old site, delete their file in `data/raw/showroom/` (or the whole folder) and
run it again. Vehicles with no photos on the old site are skipped.

## Pages

| Route | Rendering | What it is |
|---|---|---|
| `/` | static | Hero, categories, new arrivals, promo banners, shop by bike, sale, garage, showroom |
| `/shop/[group]?category=&sort=` | SSR | `helmets`, `gear`, `parts`, `accessories`, `apparel` with category filter and sort |
| `/product/[slug]` | SSR | Product detail (slug = Shopify handle) with gallery, options, add to cart |
| `/search?q=` | SSR | Search by name, brand, category or product code |
| `/motorcycles` | static | Showroom step 1: choose a category (Sports, Cruising, Naked, Scooters, Buggies, Jet Ski ...) |
| `/motorcycles/[category]?sort=` | SSR | Step 2: the vehicles in that category, with chips to switch category |
| `/motorcycles/[category]/[bike]` | SSR | Step 3: photo gallery, make/model/year/mileage, modifications, WhatsApp/call/test ride |
| `/cart` | SSR + client | Cart and cash-on-delivery checkout (server action) |
| `/contact?topic=` | SSR | Test ride, service, parts order and general enquiries (server action) |

Old Shopify links (`/products/<handle>`) redirect to `/product/<handle>`.

## Where to change things

- **Store info (address, phones, socials):** `STORE` in `lib/data.ts`
- **Showroom bikes and lifestyle photos:** `bikes` and `IMAGES` in `lib/data.ts`
- **Logo:** `public/logo.png` (transparent; `public/logo.jpg` is the original)
- **Currency:** `lib/format.ts`
- **Colors / fonts / layout:** `app/globals.css`
- **Form handling (newsletter, enquiries, orders):** `app/actions.ts`

## Brand logo slider

The home page slider (`components/BrandMarquee.tsx`) builds its three rows from the data in `lib/brands.ts`:
helmet/safety brands and parts brands from the shop products, and motorcycle makes from the showroom.

- All logos share one look: single colour, same visual size, no boxes. The site uses `public/brands/<slug>.png`, a
  **black logo on a transparent background**, and recolours it with CSS (grey, black on hover).
- **Add or replace a logo:** save a black-on-transparent PNG as `public/brands/<slug>.png` (e.g. `ls2.png`,
  `can-am.png`, `michelin.png`), trimmed tight, about 160px tall, then rebuild. Brands without a file show as a text wordmark.
- The original colour logos are in `public/brands/original/` (from Wikimedia Commons, see `public/brands/SOURCES.md`).

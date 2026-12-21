# Yapiko Kyiv

[Live demo](https://vldxrks.github.io/portfolio/yapiko/) · [Official Yapiko site](https://yapiko.ua/ua/kyiv/)

A portfolio storefront built with React, TypeScript and Vite. Search the Kyiv menu, open a product page and try the cart. Checkout runs in the browser as a demo. Place real orders on the official site.

## Run locally

Use Node.js 20.19 or later in the 20.x line, or Node.js 22.12 or later. From this folder, run:

```sh
npm ci
npm run dev
```

Use `npm test` to check order validation, cart limits, product URLs and generated HTML. Run `npm run build` and `npm run preview` to check the static build.

To try checkout, use a test number such as `+380501234567`. The cart clears after confirmation.

## Menu and delivery data

The menu is a snapshot of the [Kyiv catalog](https://yapiko.ua/ua/kyiv/) from December 19, 2026. It includes 230 products. The category files are in `src/data/menu/`. A product can appear in several categories. Some listings omit ingredients, and variable portions show the base price. Product photos load from Yapiko, with a fallback when a photo is unavailable.

The interface defaults to Ukrainian. English and Polish are available in the language switcher, and the browser remembers the selection.

Standard delivery zones list UAH 99 for orders below UAH 499 and free delivery from UAH 499. The zone map lists about 45 minutes. Yapiko's general delivery page lists delivery from 30 minutes. Eligible items are 10% off for pickup. Check current prices, availability and the rules for your address with Yapiko. [Delivery and payment](https://yapiko.ua/ua/kyiv/shipping-and-payment/) · [Locations](https://yapiko.ua/ua/yak-nas-znayti-3/)

## GitHub Pages

In `vldxrks/portfolio`, `.github/workflows/pages.yml` builds this folder on Node.js 22, runs the tests and copies `dist/` to `yapiko/` inside the Pages artifact. GitHub Actions publishes it from `main`.

`YAPIKO_PUBLIC_URL` is the full public address including the subdirectory. Vite uses it for asset paths and internal routes. The build uses it for canonical URLs, the sitemap and social previews. To reproduce the production build from the portfolio root:

```sh
npm ci --prefix projects/yapiko
YAPIKO_PUBLIC_URL=https://vldxrks.github.io/portfolio/yapiko/ npm run build --prefix projects/yapiko
```

For a local subdirectory check, build and preview with `YAPIKO_BASE_PATH` set to `/portfolio/yapiko/` in both commands. Open `/portfolio/yapiko/menu/sushi-losos/`. Each product gets its own `index.html`. Builds without a public URL set `noindex`.

## Netlify

Point Netlify at this project folder. `netlify.toml` sets Node.js 22, runs `npm run build` and publishes `dist/`. Set `YAPIKO_PUBLIC_URL` to the final address. Netlify reads `dist/_headers` and uses `dist/404.html` for a standalone deployment. GitHub Pages uses the portfolio's root 404 page for missing URLs.

The build sets a Content Security Policy and referrer policy in the HTML for static hosting. See the [security audit](docs/security-audit.md) for details. Crawlers read `robots.txt` at the host root. The published [Yapiko sitemap](https://vldxrks.github.io/portfolio/yapiko/sitemap.xml) can be submitted separately.

## Assets

The Yapiko logo and mark come from the official site. The original SVGs are in `public/brand/`. `BrandLogo` recolors the vectors for the storefront. The icons and social preview use the same marks.

[Clash Display](https://www.fontshare.com/fonts/clash-display) and [General Sans](https://www.fontshare.com/fonts/general-sans) are served locally under the [Fontshare license](https://www.fontshare.com/licenses/itf-ffl). Manrope supplies Cyrillic glyphs.

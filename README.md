# DJ Skizz · official website

> **Which branch is which?**
> - `shopify-theme` is the real site: a Shopify theme with real products, cart and checkout. **Make changes there first.**
> - `main` (this branch) is the static design preview on GitHub Pages: https://louisliberty.github.io/DJ-Skizz-Web/. Keep it in sync with the theme.

Static website for DJ Skizz and the Different Worlds Music Group (DWMG) store. Plain HTML, CSS and a small amount of JavaScript. There's no build step or framework.

## Pages

| Path | What it is |
|---|---|
| `/` | Shop-first homepage: hero, New & available, Heavy Artillery drum kit, merch, videos, SHOOSH, newsletter |
| `/discography/` | Every release, filterable by Albums / Collaborations / Singles & 7"s / Instrumentals |
| `/credits/` | Production credits table, plus DJ, radio and label credits |
| `/store/` | Shop: every product with category chips (All · Vinyl & CDs · Test pressings · Drum kits · Merch). The menu links open it filtered with `?c=music`, `?c=drum-kits` or `?c=merch`. Sold-out titles stay listed after the available ones |
| `/products/<name>/` | Product pages (8 so far, from the live store's catalog page 3): photo gallery, price, tracklist, credits. Images in `assets/img/products/<name>/` |
| `/releases/rose-gold/` | Release page template (cover, formats, tracklist, credits, streaming links) |
| `/videos/` | Featured video plus a grid of videos |
| `/dwmg/` | DWMG label page: intro, facts, releases, artists, story, contact |
| `/contact/` | Contact form (preview only, not connected; on Shopify it sends to the store email) |
| `/about/` | Bio and the DWMG label |
| `404.html` | Not-found page |

Shared files live in `assets/`: `css/site.css`, `js/site.js` and `img/`.

The DWMG logo is inline SVG (the letters) plus real text ("Different Worlds Music Group"), so the label name is crawlable. It's the same markup as the theme's `snippets/dwmg-logo.liquid`. The name is shown under the letters when the logo is 240px wide or more, and visually hidden (still in the page) when it's smaller.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

Any static host works: GitHub Pages, Netlify, Cloudflare Pages or Vercel.

- **GitHub Pages:** go to Settings → Pages → Deploy from branch → `main` / root.
- **Custom domain:** add a `CNAME` file containing the domain, then point DNS at the host.

## Store and checkout (Shopify)

The site's cart is a front-end preview only. It's stored in the visitor's browser, and the **Checkout** button sends people to the existing Shopify store. To take real orders, pick one of these:

1. **Shopify Buy Buttons:** create a Buy Button for each product in Shopify (Sales channels → Buy Button) and paste its embed code in place of the matching `data-add` button.
2. **Product links:** point each product button at its Shopify product URL.
3. **Shopify theme:** port these templates into a Shopify theme (Liquid), so the catalog, variants and stock come from Shopify directly. Tracklists and credits can live in product metafields.

Replace every `[SHOPIFY_STORE_URL]` with the store's address, for example `https://shop.example.com`.

## Placeholders to fill in

Search the HTML for `[` to find them all:

- `[price]` and `[format]`: Rose Gold, The Pierre Hotel, B.Q.E. and the hoodie
- `[year]`: production credits without a confirmed year
- `[SHOPIFY_STORE_URL]`, `[NEWSLETTER_FORM_ACTION]` (e.g. the Mailchimp or Klaviyo form URL) and `[contact-email]`
- Social, streaming and video links: `[instagram]`, `[youtube]`, `[spotify]`, `[video-link]`, `[rose-gold]`
- A short quote from Skizz for the About page and the Rose Gold page

Some discography entries don't have cover art yet (Wet Dirt, Siegfried, Billy Ocean, Cashmere Dice, The Way We Were, Cruise Control, Hot Breath, R.A.W., B.Q.E. Instrumentals). They show a typographic tile instead. To add a cover:

1. Add the image to `assets/img/`.
2. Swap the tile's `<span class="cov" …>` for an `<img>` like the others.

## Adding a release page

1. Copy `releases/rose-gold/` to `releases/<slug>/`.
2. Update the title, artwork, formats, tracklist and credits.
3. Link to the new page from the discography card.
4. Add the page to `sitemap.xml`.

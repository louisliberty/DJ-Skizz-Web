# DJ Skizz · Shopify theme

This is the `shopify-theme` branch: the production version of the DJ Skizz site, built as a Shopify Online Store 2.0 theme.

> **Which branch is which?**
> - `shopify-theme` is the real site. It runs inside Skizz's Shopify store, with real products, cart and checkout. **Make changes here first.**
> - `main` is a static design preview on GitHub Pages (https://louisliberty.github.io/DJ-Skizz-Web/). It's kept in sync for sharing the design.

## What's in the theme

| Page | Template | How to edit |
|---|---|---|
| Home | `index.json` | Theme editor: hero, credits strip, discography, credits, store, drum kit, videos, about |
| Discography | `page.discography.json` | Theme editor: one block per release |
| Production credits | `page.credits.json` | Theme editor: one block per credit |
| Videos | `page.videos.json` | Theme editor: one block per video (YouTube link and thumbnail) |
| About | `page.about.json` | Theme editor |
| DWMG (label) | `page.dwmg.json` | Theme editor: intro, facts, releases, artists, story, contact |
| Store | `collection.json` | Shopify products and collections |
| Release / product | `product.json` | Product details plus metafields (see below) |
| Cart, search, 404, blog, password, gift card | Standard templates | |

Add to cart works from every product card and product page. It uses Shopify's cart, opens a cart drawer, and checkout is Shopify's own.

## Setup in the Shopify admin (one time)

### 1. Connect the theme

1. Install the Shopify GitHub app.
2. In the Shopify admin, go to **Online Store → Themes → Add theme → Connect from GitHub**.
3. Choose `louisliberty/DJ-Skizz-Web` and the branch `shopify-theme`.

The theme arrives **unpublished**, so the live site isn't affected. Use **Preview** to get a link to share.

### 2. Create the pages

Go to **Online Store → Pages**. Create each page below and pick its template in the right-hand panel:

| Page title | Handle (URL) | Template |
|---|---|---|
| Discography | `discography` | `page.discography` |
| Credits | `credits` | `page.credits` |
| Videos | `videos` | `page.videos` |
| About | `about` | `page.about` |
| DWMG | `dwmg` | `page.dwmg` |

### 3. Set up the menu

Go to **Online Store → Navigation → Main menu** and add these links:

- Discography → `/pages/discography`
- Credits → `/pages/credits`
- Store → `/collections/all`
- Videos → `/pages/videos`
- About → `/pages/about`
- DWMG → `/pages/dwmg`

### 4. Add product metafields (optional, for release pages)

Go to **Settings → Custom data → Products → Add definition**. Use namespace `custom` for each:

| Name | Key | Type | Example |
|---|---|---|---|
| Artist | `custom.artist` | Single line text | CRIMEAPPLE & DJ Skizz |
| Released | `custom.released` | Single line text | 2025 |
| Label | `custom.label` | Single line text | Different Worlds Music Group |
| Produced by | `custom.producer` | Single line text | DJ Skizz |
| Featuring | `custom.featuring` | Single line text | Estee Nack, Lil Eto |
| Tracklist | `custom.tracklist` | Multi-line text | One track per line: `A1 \| Taste Like Butter \| 2:17` |
| Spotify | `custom.spotify` | URL | |
| Apple Music | `custom.apple_music` | URL | |
| Bandcamp | `custom.bandcamp` | URL | |
| YouTube | `custom.youtube` | URL | |

Fill these in on each product page in the admin. Any field left empty is simply hidden on the site.

### 5. Theme editor (Online Store → Customize)

Set these once:

- **Hero:** pick the "Latest release" product, for example Chopped Cheese.
- **Drum kit:** pick the Heavy Artillery product. The kit contents (one per line, e.g. `96 Snares`) show as drum pads, and the numbers are added up for the "sounds" total.
- **Store products:** pick a collection, or leave it empty to show everything.
- **Footer:** add Instagram, YouTube and Spotify links.
- **Videos:** paste each YouTube link and upload thumbnails.
- **Discography and Videos:** release covers and video thumbnails can be uploaded per block. Until they are, the theme uses the images bundled in `assets/`.

## Making updates

Skizz can do all of this without code:

- **New release in the store:** Products → Add product, using variants for formats (LP, CD, 7") and filling in the metafields above.
- **Add it to the discography:** Customize → Discography page → Add block → Release.
- **New production credit:** Customize → Credits page → Add block → Credit.
- **New video:** Customize → Videos page → Add block → Video.
- **Homepage text and photos:** Customize → Home.

## Development

If this branch is connected through the GitHub integration, changes made in the theme editor are committed back to this branch automatically. Pull before editing.

To check the theme: `shopify theme check`. To preview locally: `shopify theme dev --store <store>.myshopify.com`.

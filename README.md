# DJ Skizz · Shopify theme

This is the `shopify-theme` branch: the production version of the DJ Skizz site, built as a Shopify Online Store 2.0 theme.

> **Which branch is which?**
> - `shopify-theme` is the real site. It runs inside Skizz's Shopify store, with real products, cart and checkout. **Make changes here first.**
> - `main` is a static design preview on GitHub Pages (https://louisliberty.github.io/DJ-Skizz-Web/). It's kept in sync for sharing the design.

## What's in the theme

| Page | Template | How to edit |
|---|---|---|
| Home | `index.json` | Theme editor: hero, New & available (product grid), drum kit, merch row, videos, SHOOSH strip. Discography, credits and about sections are switched off on the homepage (still in the editor) |
| Discography | `page.discography.json` | Theme editor: one block per release |
| Production credits | `page.credits.json` | Theme editor: one block per credit |
| Videos | `page.videos.json` | Theme editor: one block per video (YouTube link and thumbnail) |
| About | `page.about.json` | Theme editor |
| DWMG (label) | `page.dwmg.json` | Theme editor: intro, facts, releases, artists, story, contact |
| Contact | `page.contact.json` | Contact form (name, email, phone, topic, message). Messages go to the store's sender email |
| Shop pages | `collection.json` | Shopify products and collections, with category chips (All · Vinyl & CDs · Test pressings · Drum kits · Merch) |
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

### 3. Set up the shop: product types and collections

The site is built around selling. Each product's **Product type** (on the product page in the admin) decides how its card looks and which shop page it lands on:

| Product type (as in his store) | Card look | Example title |
|---|---|---|
| Anything with `Vinyl`, `LP`, `Record`, `7"` or `12"` (e.g. `7" Vinyl Record`) | Cover with a record sliding out (the label shows the cover art) | Rose Gold LP |
| `Test Pressing` | Cover with a white-label record and a "Test pressing" badge | Rose Gold LP Test Pressing |
| Anything else (`Compact Disc`, `Cassette`, `Drum Kit`, `Merch`…) | The main image as is; white backgrounds blend into the light tile | "Wet Dirt" CD |

Put the format in the product title (like ALC: "… LP", "… CD", "… 7\""). If a vinyl product's main image is already a styled product shot (record out of the sleeve), add the tag `photo` and the card shows the image as is. Product pages show every product image as a clickable gallery.

Sold-out products stay listed (with a "Sold out" badge) so visitors can see the catalog. Available products always come first. To list an old release as sold out, set its inventory to 0 with "Continue selling when out of stock" off.

Then create these **automated collections** (Products → Collections → Create collection → Automated):

| Collection | Handle | Condition |
|---|---|---|
| Vinyl & CDs | `music` | Product type contains Vinyl **or** Disc **or** CD **or** Cassette **or** Record **or** Test (any condition) |
| Test pressings | `test-pressings` | Product type contains Test |
| Drum kits | `drum-kits` | Product type contains Kit |
| Merch | `merch` | Product type is equal to Merch |

The category chips on the shop pages appear automatically for these handles (a chip is hidden while its collection is empty). To use other collections, add **Category link** blocks to the Collection template in the theme editor.

**Contact page:** his store already has a page with the handle `contact`. In Online Store → Pages → Contact, set the theme template to `page.contact`. Messages from the form arrive at the email set in Settings → Notifications (sender email). The "What's it about?" topics and the side note can be edited in the theme editor.

### 4. Set up the menu

Go to **Online Store → Navigation → Main menu** and add these links:

- Vinyl & CDs → `/collections/music`
- Drum Kits → `/collections/drum-kits`
- Merch → `/collections/merch`
- Videos → `/pages/videos`
- DWMG → `/pages/dwmg`
- About → `/pages/about`

Discography and Credits are linked from the footer (Customize → Footer).

### 5. Add product metafields (optional, for release pages)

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

### 6. Theme editor (Online Store → Customize)

Set these once:

- **Hero:** pick the "Latest release" product, for example Chopped Cheese.
- **Drum kit:** pick the Heavy Artillery product. The kit contents (one per line, e.g. `96 Snares`) show as drum pads, and the numbers are added up for the "sounds" total.
- **New & available:** leave the collection empty to show everything (available first, then sold out), or pick one.
- **Merch row:** uses the `merch` collection and stays hidden until it has products.
- **Footer:** add Instagram, YouTube and Spotify links.
- **Videos:** paste each YouTube link and upload thumbnails.
- **Discography and Videos:** release covers and video thumbnails can be uploaded per block. Until they are, the theme uses the images bundled in `assets/`.

## Making updates

Skizz can do all of this without code:

- **New release in the store:** Products → Add product. Set the product type (see the table above), put the format in the title, and fill in the metafields. A release on LP and CD can be two products (each card gets a quick "Add" button) or one product with variants (the card shows "From $…" and a "Choose" button).
- **Add it to the discography:** Customize → Discography page → Add block → Release.
- **New production credit:** Customize → Credits page → Add block → Credit.
- **New video:** Customize → Videos page → Add block → Video.
- **Homepage text and photos:** Customize → Home.

## Development

If this branch is connected through the GitHub integration, changes made in the theme editor are committed back to this branch automatically. Pull before editing.

To check the theme: `shopify theme check`. To preview locally: `shopify theme dev --store <store>.myshopify.com`.

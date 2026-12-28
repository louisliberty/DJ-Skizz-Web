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
| About | `page.about.json` | Theme editor: tabs (Bio · DWMG · Discography · Credits), bio, then the DWMG label section (intro, facts, story, artists, contact) |
| Contact | `page.contact.json` | Contact form (name, email, phone, topic, message). Messages go to the store's sender email |
| Shop pages | `collection.json` | Shopify products and collections, with the Physical · Digital switch and category chips (Physical: All · Vinyl · CDs · Cassettes · Merch; Digital: All · Albums · EPs · Singles · Drum Kits) |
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
| Music | `music` | Product type contains Vinyl **or** Disc **or** CD **or** Cassette **or** Record **or** Test (any condition) |
| Test pressings | `test-pressings` | Product type contains Test |
| Drum kits | `drum-kits` | Product type contains Kit |
| Merch | `merch` | Product type is equal to Merch |

The category chips on the shop pages appear automatically for these handles (a chip is hidden while its collection is empty). To use other collections, add **Category link** blocks to the Collection template in the theme editor.

**Contact page:** his store already has a page with the handle `contact`. In Online Store → Pages → Contact, set the theme template to `page.contact`. Messages from the form arrive at the email set in Settings → Notifications (sender email). The "What's it about?" topics and the side note can be edited in the theme editor.

### 4. Set up the menu

Go to **Online Store → Navigation → Main menu** and add these links:

- Shop → `/collections/all` (the shop's Physical view: vinyl, CDs, cassettes and merch; the Digital switch is right there)
- Drum Kits → `/pages/digital?c=kits` (or `/collections/drum-kits` until the Digital page exists)
- Merch → `/collections/merch`
- Videos → `/pages/videos`
- About → `/pages/about`

Keep this order: the first four links sit left of the centered wordmark, About on the right (next to Cart). The DWMG logo in the header goes to the DWMG section of About (`/pages/about#dwmg`).

Discography, Credits and DWMG are linked from the About tabs and the footer (Customize → Footer). There is no separate DWMG page: if one exists from an earlier setup, delete it and import `setup/redirects.csv`, which sends `/pages/dwmg` to `/pages/about#dwmg`.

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
| Short title (drum kits) | `custom.short_title` | Single line text | Heavy Artillery Vol. 1 |
| Short description (drum kits) | `custom.summary` | Single line text | DJ Skizz’s sounds plus 109 vocal one-shots from Lil Fame of M.O.P. |
| Sounds line (drum kits) | `custom.sounds_line` | Single line text | 438 sounds · drums, breaks, war sounds, bass |

Fill these in on each product page in the admin. Any field left empty is simply hidden on the site.

### 6. Theme editor (Online Store → Customize)

Set these once (homepage, top to bottom):

- **Latest release:** pick the album product (e.g. Chopped Cheese) and its Release entry. The entry adds the digital price and the "EP · 8 tracks · 2026" line. Edit the featuring line by hand.
- **Selected releases:** a curated pick of five, the first one big. Each picks a product; set the year, and use "Price line" for special cases such as "Digital $20 · vinyl sold out".
- **Drum kits:** shows the `drum-kits` collection as horizontal cards. Fill the three drum-kit metafields above for a clean title, one-line description and sounds line.
- **About strip** and **Promo strip (SHOOSH):** text and links only.
- **Shop cards** use each product's main image as the cover. With the Vinyl, CDs or Cassettes filter on, each card switches to that format's variant image and price, so give every variant its photo. Keep the album cover as image 1 (the merged CSV already does this). Tag a product `new` to show the "New" label.
- The old Hero, New & available, Drum kit, Merch row and Videos sections are still in the template but turned off. Turn them back on in the editor if needed.
- **Footer:** add Instagram, YouTube and Spotify links.
- **Videos:** paste each YouTube link and upload thumbnails.
- **Discography and Videos:** release covers and video thumbnails can be uploaded per block. Until they are, the theme uses the images bundled in `assets/`.

### 7. Releases: one product per album, physical and digital

Each album is **one product** with its physical formats as options (CD, Cassette, Vinyl LP · Black, …), at `/products/<album>` (e.g. `/products/breakfast-in-hradec`). The product page also offers the **digital** version (bought on Bandcamp) and plays the album with Bandcamp's player. That data lives in a **Release** entry linked to the product. Merch stays as separate products. Albums with no physical version (Siegfried, R.A.W., Kings from Queens) get a release page instead.

Do the steps in this order.

**a. Create the "Release" metaobject** (Settings → Custom data → Metaobjects → Add definition)

- Name: `Release`, type handle: `release`
- Fields (use these exact keys):

| Key | Type | Example |
|---|---|---|
| `title` | Single line text (display name) | Rose Gold |
| `artist` | Single line text | CRIMEAPPLE x DJ Skizz |
| `kind` | Single line text | Album, EP or Single |
| `release_date` | Date | 2025-05-23 |
| `track_count` | Integer | 12 |
| `cover` | File (image) | the cover art |
| `digital_price` | Single line text | 20 |
| `bandcamp_url` | URL | https://djskizz.bandcamp.com/album/rose-gold |
| `bandcamp_embed` | Single line text | album=1913850651 (a single track: track=302751091) |
| `spotify_url` | URL | optional |
| `instrumentals_url` | URL | optional, the instrumental version on Bandcamp |
| `instrumentals_price` | Single line text | optional |
| `products` | Product, list of products | the album's product, then its merch |

- Access: turn on **Storefronts**, and turn on **Publish entries as web pages** (Online Store) with the template `release`. Releases that have a product forward to it, so only the digital-only ones show their own page. Their web address is `/pages/release/<handle>` (e.g. `/pages/release/siegfried`); the Discography page links there, so keep the handles as in `releases.csv`.

**b. Add a variant metafield** (Settings → Custom data → Variants): `custom.format_note`, single line text. It's the small line under a format, like "Limited to 150 copies worldwide". The values are in `setup/format-notes.csv`.

**b2. Add a product metafield for buying notes** (Settings → Custom data → Products): `custom.callouts`, **multi-line text**, one note per line. These are short notes like "Pre-order, ships around …", "Only 100 pressed" or "Ships in 1-2 weeks". They show in a callout box under the buy button. Each line gets a label and icon from its wording: Pre-order, Limited pressing, Shipping or Note. The merged import fills them in. For other products, the notes are in `setup/callouts.csv` (currently only the Smoke crewneck); move the line out of that product's description into the field.

**c. Import the merged products.** Products → Import → `setup/products-merged.csv`.

- It holds 15 album products, with formats as options, the photos of every old format, the description, artist and tracklist.
- They import as **drafts**, so nothing changes on the live store yet.
- Photos load from the preview site; re-upload sharper originals any time.
- Then, for each draft:
  1. Set the **stock** of each format (sold-out formats import at 0, the others need their counts).
  2. Add the format notes from step b.
  3. Check the page.
  4. Set it to **Active**.

**d. Retire the old per-format products** (e.g. "Breakfast in Hradec" CD, Cassette and LP). Archive or delete them only after the new products are active. Archive keeps their order history.

**e. Import the redirects.** Online Store → Navigation → URL Redirects → Import → `setup/redirects.csv`. It has 25 redirects, so old links and search results go to the new album pages. Redirects only work once the old product is archived or deleted.

**f. Add the 18 releases.** Every value is in `setup/releases.csv`, newest first. The last column links to the Bandcamp cover art to download and upload as `cover`. The `products` column lists the handles to pick: the album product first, then merch.

**g. Create the Digital page.** Online Store → Pages → Add page: title `Digital`, template `page.digital`. Its URL must end in `/pages/digital`. Once it exists:

- The shop shows the **Physical · Digital** switch.
- Drum kits move to the Digital side (they still add to cart here).
- Album cards get a "+ Digital" tag.
- Point the menu's "Drum Kits" item at `/pages/digital?c=kits`.

Shop filters:
- **Physical:** All, Vinyl, CDs, Cassettes, Merch. A product shows under every format in its option names ("Vinyl LP · Black", "CD", "Cassette"), so an album on all three appears under each. Merch is anything in the `merch` collection.
- **Digital:** All, Albums, EPs, Singles, Drum Kits. These follow each Release's `kind`.

Stock: physical stock always comes from Shopify. Bandcamp keeps its own count, so keep the two in step.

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

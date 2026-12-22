# P.E.P.P.E.R

🇬🇧 English · [🇪🇸 Español](README.es.md)

> [!IMPORTANT]
> **Personal, non-profit project, built only to try out technologies.** It is not a product, earns no money and is not official: no affiliation with or endorsement by Marvel, Disney, Fandom, Tumblr or ComicBook.com. All trademarks, texts and images belong to their owners.

**Live demo: <https://blopeznet.github.io/pepper/>**

Marvel news, a character wiki with voice search, and a photo gallery. A responsive web app (phone, tablet, desktop) with light/dark/Iron Man themes and English/Spanish UI, built with **Vue 3 + JavaScript + Vite**.

It is the web port of an older Xamarin.Forms app (still available in the git tag `xamarin-legacy`).

| | Desktop | Tablet | Mobile |
|---|---|---|---|
| Pepper chat | <img src="docs/screenshots/en/desktop-chat.jpg" width="300"> | <img src="docs/screenshots/en/tablet-chat.jpg" width="200"> | <img src="docs/screenshots/en/mobile-chat.jpg" width="130"> |
| Home | <img src="docs/screenshots/en/desktop-home.jpg" width="300"> | <img src="docs/screenshots/en/tablet-home.jpg" width="200"> | <img src="docs/screenshots/en/mobile-home.jpg" width="130"> |
| Voice search | <img src="docs/screenshots/en/desktop-voice.jpg" width="300"> | <img src="docs/screenshots/en/tablet-voice.jpg" width="200"> | <img src="docs/screenshots/en/mobile-voice.jpg" width="130"> |
| Character detail | <img src="docs/screenshots/en/desktop-detail.jpg" width="300"> | <img src="docs/screenshots/en/tablet-detail.jpg" width="200"> | <img src="docs/screenshots/en/mobile-detail.jpg" width="130"> |
| Summary (comic style) | <img src="docs/screenshots/en/desktop-summary.jpg" width="300"> | <img src="docs/screenshots/en/tablet-summary.jpg" width="200"> | <img src="docs/screenshots/en/mobile-summary.jpg" width="130"> |
| Gallery cards | <img src="docs/screenshots/en/desktop-gallery.jpg" width="300"> | <img src="docs/screenshots/en/tablet-gallery.jpg" width="200"> | <img src="docs/screenshots/en/mobile-gallery.jpg" width="130"> |
| Lightbox | <img src="docs/screenshots/en/desktop-lightbox.jpg" width="300"> | <img src="docs/screenshots/en/tablet-lightbox.jpg" width="200"> | <img src="docs/screenshots/en/mobile-lightbox.jpg" width="130"> |

Light theme: <img src="docs/screenshots/en/desktop-detail-light.jpg" width="420">

Iron Man theme: <img src="docs/screenshots/en/desktop-ironman.jpg" width="420">


> The Tumblr gallery is not shown in the screenshots on purpose: it displays other people's posts.

## Features

| Feature | Source | Notes |
| --- | --- | --- |
| Pepper chat (home) | Local rules, no AI model | Small talk, character search, latest news; limited on purpose |
| Navigation | Router history | Back/forward, breadcrumbs, app-like bottom bar (Pepper, RSS, Wiki, Tumblr) |
| Translate to Spanish | Chrome `Translator` or Google Translate | Works in any browser |
| Wiki search + character detail | Marvel Database on Fandom (MediaWiki API) | Structured detail view, see below |
| Voice search | Web Speech API | Mic button, EN/ES recognition toggle, fuzzy fallback ("spiderman" finds "Spider-Man"). Chrome, Edge, Safari |
| Read aloud | `speechSynthesis` | "Listen" reads the character summary |
| News | Any RSS feed through [rss2json](https://rss2json.com) | Default: ComicBook.com Marvel feed, infinite scroll |
| Gallery by tag | Tumblr API v2 `/tagged` | Global tag search like `tumblr.com/tagged/marvel`, with "load more". Optional, needs only an API key |
| English / Spanish | Built-in i18n | Auto-detected, switch in the header. Wiki/news/Tumblr content is in English, translatable on demand |
| Light / dark / auto theme | CSS variables + `localStorage` | No flash on load |
| Responsive | CSS grid, `clamp()`, safe areas | Bottom tab bar on phones, sticky section nav, back-to-top |

**Removed vs. the Xamarin app:** the Marvel Developer API (discontinued). Character data now comes from the wiki.

### Character detail view

The Fandom article is parsed (`parseArticle` in [`src/services/wiki.js`](src/services/wiki.js)) instead of dumped as HTML:

- **Hero:** cover (click to enlarge), name in comic font, alias, key facts, actions (listen, share, open source).
- **Quote** as a speech bubble and **summary** as a comic narration box (Comic Neue; titles in Bangers, both bundled via `@fontsource`).
- **Profile:** the infobox in collapsible cards, sticky side panel on desktop.
- **Sections** (History, Personality…) as accordions with reading time, "expand all" and a sticky section nav with scroll-spy.
- **Gallery:** every article image becomes a thumbnail card tagged with its section. Click for a lightbox: arrows/keys/swipe, zoom, thumbnail strip, link to the original.
- **Links** (See Also, external) as cards. Footnote lists are dropped. Fandom's "power grid" is redrawn as stat bars.

Shortcuts: `/` focuses the search, `Esc` closes the lightbox, `←` `→` change image.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest (no network)
npm run build      # output in dist/
npm run preview    # serve dist/
```

Requires Node 18+.

## Configuration

Copy `.env.example` to `.env.local`. Everything is optional.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_TUMBLR_API_KEY` | empty | Tumblr OAuth **consumer key** (not the secret). Enables the gallery. See [docs/TUMBLR_APP.md](docs/TUMBLR_APP.md) |
| `VITE_TUMBLR_BLOG` | empty | Public blog shown when the tag box is empty (`name`, `name.tumblr.com` or custom domain) |
| `VITE_WIKI_URL` | `https://marvel.fandom.com` | Any MediaWiki/Fandom site |
| `VITE_RSS_URL` | `https://comicbook.com/category/marvel/feed/` | News feed |
| `VITE_RSS2JSON_KEY` | empty | Optional rss2json key, avoids the rate limit when scrolling news |
| `VITE_BASE` | `/` | Public base path (CI sets `/<repo>/`) |

`VITE_*` values are bundled into the public JavaScript. A Tumblr consumer key is public by design for read-only use; never put a secret here. `.env*` files are git-ignored.

## Deploy (GitHub Pages)

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) tests, builds and publishes `dist/` on every push to `main`/`master`.

1. **Settings → Pages → Source: GitHub Actions.**
2. Optional (Tumblr gallery), **Settings → Secrets and variables → Actions**: secret `TUMBLR_API_KEY`, variable `TUMBLR_BLOG`. Re-run the workflow after changing them: values are baked in at build time.

The site is served at `https://<user>.github.io/<repo>/`. The build copies `index.html` to `404.html` so deep links (`/wiki/Spider-Man`) survive a reload. Other hosts: build without `VITE_BASE` and add an SPA rewrite to `index.html`.

## Regenerating the screenshots

```bash
npm run build && npm run screenshots   # needs Chrome (or Playwright's Chromium) and network
```

Output goes to `docs/screenshots/<lang>/`. Speech recognition is mocked so the mic flow can be shown headless.

## Project layout and docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): modules, data flow, article parser, i18n, theme, deploy.
- [docs/TUMBLR_APP.md](docs/TUMBLR_APP.md): values for registering the Tumblr app.
- [CLAUDE.md](CLAUDE.md): notes for AI coding assistants working on this repo.

## Mapping from the Xamarin app

| Xamarin | Vue |
| --- | --- |
| `Xam.Wikia` + `WikiaApiService` | `src/services/wiki.js` |
| `Xam.Rss` + `LoadRss` | `src/services/rss.js`, `composables/useNews.js` |
| `Xam.Tumblr` + `TumblrApiService` | `src/services/tumblr.js` |
| `Xam.Marvelous` + `MarvelApiService` | removed |
| `MainViewModel` (singleton) | composables + per-view state |
| `Views/*.xaml` | `src/views/*.vue`, `src/components/*.vue` |
| `Connectivity` plugin | `composables/useOnline.js` |
| WebView with local CSS overrides | parsed + sanitized HTML, comic styles in `assets/detail.css` |

## Known limits

- "Translate" uses Chrome's built-in translator when its model is installed; otherwise the page text is sent to Google's unofficial translate endpoint, which may stop working.
- News go through a third-party converter (rss2json, free-tier rate limits).
- Fandom pages can be large (some reach ~1 MB of HTML).
- Tumblr tag search returns 20 posts per call across all post types; only posts with images are shown, so a page can have few (use "Load more").

## Credits and licensing

- Article text and images: [Marvel Database](https://marvel.fandom.com) contributors, CC-BY-SA; images are © their owners.
- Fonts: [Bangers](https://fonts.google.com/specimen/Bangers) and [Comic Neue](https://fonts.google.com/specimen/Comic+Neue), SIL Open Font License.
- Libraries: Vue, vue-router, Vite, DOMPurify, Vitest, Playwright.
- No license file has been added to this repository yet.

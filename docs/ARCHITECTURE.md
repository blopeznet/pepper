# Architecture

Vue 3 (`<script setup>`, plain JavaScript) + vue-router + Vite. No UI framework, no state library, one runtime dependency besides Vue (DOMPurify). Everything runs in the browser: there is no backend.

```
src/
├── main.js                 entry: fonts, styles, router, mount
├── App.vue                 shell: top bar (brand, theme/language toggles, search, tabs), banner, page, footer
├── router/index.js         routes (lazy views), base path from Vite
├── views/                  one file per route
│   ├── ChatView            home: rule-based Pepper chat
│   ├── HomeView            /news: hero + RSS grid, infinite scroll
│   ├── NewsView            news detail (reads the cached feed)
│   ├── WikiView            character detail (the big one)
│   ├── GalleryView         Tumblr tag gallery
│   └── NotFoundView
├── components/             SearchBox, Lightbox, GalleryGrid, FactsPanel, NewsCard, toggles, states
├── composables/            useAsync, useNews, useTheme, useVoice, useRecent, useOnline, useDebounced, useChat, useNavHistory, useTranslate
├── services/               all network + parsing (no UI)
│   ├── wiki.js             Fandom/MediaWiki: search, article, clean, parse
│   ├── rss.js              RSS via rss2json
│   ├── tumblr.js           Tumblr API v2
│   ├── chat.js             intent detection for the chat
│   ├── config.js, http.js
├── i18n/                   en.js, es.js, index.js (tiny reactive i18n)
└── assets/                 main.css (layout, theme vars), detail.css (comic look, detail page, lightbox)
```

## Data sources

| Feature | Source | CORS | Notes |
| --- | --- | --- | --- |
| Search, character pages | `https://marvel.fandom.com/api.php` (MediaWiki API) | `origin=*` | Prefix search, then full-text fallback (voice returns "spiderman" for "Spider-Man") |
| News | any RSS feed through `api.rss2json.com` | yes | Feeds rarely send CORS headers, hence the converter |
| Gallery | `api.tumblr.com/v2/tagged` (+ optional blog) | yes | API key only. `npf=true` so modern posts are not returned as HTML text posts |

The original Xamarin app also used the Marvel Developer API. It is discontinued and was removed.

## The article pipeline (`services/wiki.js`)

```
getArticle(title)
  └─ MediaWiki action=parse  → raw HTML (can be ~1 MB)
      └─ cleanArticleHtml    → DOMPurify, drop svg/info icons/footnotes/nav boxes, un-lazy images,
                               upscale thumbnails, rewrite /wiki/X links (href with base + data-to)
          └─ parseArticle    → { alias, covers, quote, lead, description, facts[], sections[], gallery[], links[] }
```

- `facts` = the infobox, grouped. `sections` = one per `<h2>`; figures are pulled out of them into `gallery` (tag = nearest `<h3>/<h4>`).
- "See Also" / "Links and References" become `links`; reference lists are dropped.
- Unknown page shapes (disambiguation, comics) degrade to a single "article" section, so the page never renders empty.
- Generated labels are language-neutral i18n keys (`key: 'basic'`, `key: 'article'`), never hard-coded text.

`WikiView` only lays this data out. All HTML that reaches `v-html` has been through DOMPurify (`cleanArticleHtml`) or comes from translation strings we own (`tHtml` escapes parameters).

## Cross-cutting pieces

- **i18n** (`src/i18n`): two locales, reactive `locale` ref, `t(key, params)`; unknown keys return the key, so services can throw i18n keys as error messages (`err.tumblr.404`) and views show `t(error)`. Locale comes from `localStorage`, else `navigator.language`. A test checks both languages have identical keys and placeholders. Article text, news and Tumblr content are only translated on demand (`useTranslate`: Chrome `Translator` or Google's unofficial endpoint).
- **Theme** (`useTheme`): `auto | light | dark | ironman`. CSS variables on `:root`; `data-theme` forces a mode, no attribute follows the OS. An inline script in `index.html` applies the saved value before first paint.
- **Voice** (`useVoice`): Web Speech API for input (recognition language EN/ES toggle, default EN because wiki names are English) and "listen" (speech synthesis). Both feature-detected.
- **Lightbox**: teleported to `<body>`, keyboard/swipe/zoom, focus restored on close. Shared by the wiki gallery and the Tumblr gallery through `GalleryGrid`.
- **Responsive**: CSS grid with `clamp()`. The tabs are a fixed bottom bar at every width. At ≤720 px the top bar scrolls away and the section nav becomes the sticky element.

## Build and deploy

- `VITE_BASE` (default `/`) sets the public path. The GitHub Actions workflow passes `/<repo>/`.
- A Vite plugin copies `index.html` to `404.html` so deep links work on GitHub Pages.
- Internal wiki links keep two attributes: `href` (with base, so "open in new tab" works) and `data-to` (router path, used by click handlers).
- `VITE_*` values are inlined into the public JavaScript. Only the Tumblr consumer key (public by design) goes there, never a secret.

## Testing

`npm test` (Vitest + jsdom): HTML cleaning, article parsing, RSS and Tumblr mapping, i18n parity. No network. Visual checks are done with `npm run screenshots` (Playwright).

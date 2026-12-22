# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev                          # Vite dev server, :5173
npm run build                        # -> dist/
npm test                             # vitest (jsdom), all tests
npx vitest run tests/services.test.js -t "splits title"   # single test
npm run build && npm run screenshots # Playwright shots -> docs/screenshots/<lang>/*.jpg (needs Chrome or Playwright chromium + network)
```

No linter configured.

## Architecture

Vue 3 (`<script setup>`, plain JS) + vue-router + Vite. Port of the Xamarin app in the parent folder; Marvel API intentionally dropped (discontinued).

- `src/services/` — all network code, no Vue imports except via composables.
  - `wiki.js`: MediaWiki API on Fandom (`origin=*` for CORS). `cleanArticleHtml` is the critical piece: DOMPurify sanitize, replace lazy `data-src` images, rewrite `/wiki/X` links to router paths (`data-internal`), open other links in new tab. Always run article HTML through it before `v-html`. It also: drops `.info-icon` links and `svg` (they render as 300x150 blank boxes), upscales `scale-to-width-down/N` thumbs via `upscaleThumb` (Fandom thumbs are 130-180px), removes footnote lists (900+ items) and empty captions.
  - `parseArticle(html)` (same file) turns cleaned HTML into `{alias, covers, quote, lead, description, facts[], sections[], gallery[], links[]}`. Figures are pulled out of sections into `gallery` (tag = nearest h3/h4); See Also / Links sections become `links`; non-`<p>` nodes before the first `<h2>` become an "Artículo" section. Search: prefix search, then full-text fallback (voice yields "spiderman").
  - `rss.js`: feeds go through rss2json (feeds lack CORS). News items are cached in `composables/useNews.js` (module-level state) and `NewsView` reads them by array index (`/news/:id`), so a direct load of a news URL refetches the feed (and pages up to that index). Home has infinite scroll via `?paged=N` (`pageUrl`): needs a WordPress-style feed; one that ignores paging just stops.
  - `tumblr.js`: tag search uses global `/v2/tagged` (key only, 20 posts/call, `before` cursor for "load more", sent with `npf=true`: without it, posts made in the Tumblr app/editor come back as legacy `text` posts with HTML and would be dropped. Images are read from `photos`, NPF `content` and reblog `trail[].content`; no filtering by post type); without a tag it falls back to the optional blog (`VITE_TUMBLR_BLOG`, normalized by `blogIdentifier`). `tumblrEnabled()` = key present. Errors 401/403/404/429 get friendly messages.
  - `config.js`: reads `VITE_*` env vars (see `.env.example`).
- `src/composables/useAsync.js` — abortable fetch wrapper, latest call wins. Views use it for loading/error state.
- `src/composables/`: `useTheme` (auto/light/dark/ironman, `data-theme` on `<html>`, inline script in `index.html` avoids flash), `useVoice` (`useVoiceInput` recognition, `useSpeak` synthesis), `useRecent` (localStorage).
- `src/components/`: `Lightbox` (teleported, keys/swipe/zoom), `GalleryGrid` (cards + lightbox, shared by wiki detail and Tumblr gallery), `FactsPanel`. `views/WikiView.vue` is the detail page.
- `composables/useNavHistory.js` mirrors router history (keyed by `history.state.position`, sessionStorage) for `NavTrail` (back/forward + breadcrumbs in the topbar) and the Wiki tab target.
- `composables/useTranslate.js` + `TranslateButton` (mounted once in `App.vue`, routes in `TRANSLATABLE`): EN->ES (`services/translate.js`: Chrome `Translator` if its model is installed, else Google's unofficial endpoint); rewrites text nodes inside `[data-tr]` elements (mark new content with it).
- `/` is the chat (`ChatView`, `composables/useChat.js`): rule-based intents in `services/chat.js`, no LLM. News list (`HomeView`) lives at `/news`.
- `src/components/SearchBox.vue` — global search in the header (debounced prefix search with thumbnails), navigates to `/wiki/:title`.
- `src/assets/main.css` (layout, theme vars) + `detail.css` (comic look, detail page, lightbox; fonts Bangers/Comic Neue from `@fontsource`). `.tabs` (Pepper/News/Wiki/Gallery) is a fixed bottom bar at every width and lives outside `.topbar` (whose `backdrop-filter` would become its containing block). Fandom template CSS is stripped by DOMPurify, so what we need is re-implemented under `.wiki` (e.g. power grid stat bars).
- Routes lazy-load all views except the chat. `/wiki/:title(.*)` accepts titles with parentheses, e.g. `Peter_Parker_(Earth-616)`.

## i18n

`src/i18n` (en.js, es.js, index.js): `useI18n()` -> `t(key, params)`, `tHtml` (escapes params, for `v-html`). Add every string to BOTH files (`tests/i18n.test.js` fails on missing keys/placeholders). Services must not import i18n: they throw error messages that are i18n keys (e.g. `err.tumblr.404`) and views render `t(error)`. `parseArticle` emits language-neutral `key`s (`basic`, `article`) for generated labels. Wiki/news/Tumblr content is only translated on demand (`useTranslate`). README has two languages: keep `README.md` and `README.es.md` in sync.

## Deploy

GitHub Pages via `.github/workflows/deploy.yml`. `vite.config.js` reads `VITE_BASE` (workflow sets `/<repo>/`) and copies `index.html` to `404.html` for SPA deep links. Internal wiki links carry both `href` (with base, so new-tab works) and `data-to` (router path, used by `WikiView.onClick` and `parseArticle` links). Never hardcode `/` URLs for assets or routes; use `import.meta.env.BASE_URL` or RouterLink.

## Gotchas

- Tumblr gallery can't be verified without a real API key (tests cover only the response mapping); the original `marvelentertainment` blog is now password-protected.
- Screenshot script waits on live network (Fandom, rss2json); it fails if offline.
- Voice input needs a Web Speech API browser and mic permission; the screenshot script mocks it. Recognition language defaults to EN (wiki names are English).
- Don't commit `.env.local`.

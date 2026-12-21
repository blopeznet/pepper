# Tumblr app registration

> **Resumen en español:** copia los valores de la tabla en <https://www.tumblr.com/oauth/register>. La app solo lee posts públicos con una API key, así que callback y redirect no se usan. Después copia la *OAuth Consumer Key* (nunca el Secret) a `VITE_TUMBLR_API_KEY` (local) o al secret `TUMBLR_API_KEY` del repo (Pages).

Values for <https://www.tumblr.com/oauth/register>. Copy and paste.

The app only **reads public photo posts** with an API key: tag search (`/v2/tagged?tag=...`, same results as tumblr.com/tagged/<tag>) and, optionally, one blog's latest photos (`/v2/blog/{blog}/posts/photo`). It has no login, so no OAuth flow runs. The callback and redirect URLs are required by the form but never used.

| Field | Value |
| --- | --- |
| **Application Name** (*) | `P.E.P.P.E.R` |
| **Application Website** (*) | `https://blopeznet.github.io/pepper/` (GitHub Pages URL; works once deployed) |
| **App Store URL** | leave empty |
| **Google Play Store URL** | leave empty |
| **Application Description** (*, max 400) | see below (270 characters) |
| **Administrative contact email** (*, not public) | your own email (not written here on purpose) |
| **Default callback URL** (*) | `https://blopeznet.github.io/pepper/` |
| **OAuth2 redirect URLs** (*, space separated) | `https://blopeznet.github.io/pepper/ http://localhost:5173` |
| **Flurry Project ID** | leave empty |
| **Icon** (128x128 PNG) | `docs/tumblr/icon-128.png` |
| **Application Page Icon** (64x64 square, opaque PNG) | `docs/tumblr/icon-64.png` |
| **Mobile Dashboard Icon** (Retina) | `docs/tumblr/icon-256-retina.png` (256x256). If the form states another size, resize `icon-256-retina.png`. |

### Application Description

```
PEPPER is a personal, non-commercial learning project: a responsive Vue web app that shows Marvel news, a character wiki and a photo gallery. It reads public photo posts from a Tumblr blog by tag (read-only, API key only, no user login, no posting, no user data stored).
```

All icons are opaque RGB PNGs (red square with a white "P").

## After registering

1. Open the app page and copy the **OAuth Consumer Key**. That is the only value needed.
2. Do **not** use the Consumer Secret. This app never needs it.
3. Create `.env.local` in the project root (never commit it):

   ```
   VITE_TUMBLR_API_KEY=<consumer key>
   # optional: a public blog, shown when the tag box is empty
   VITE_TUMBLR_BLOG=<blog name, name.tumblr.com or custom domain>
   ```

4. The blog is optional. Tag search (default tag `marvel`) is global and needs only the key. If you set a blog it must be public (password-protected blogs return nothing; the original `marvelentertainment` is one now).
5. Restart `npm run dev`. The Gallery tab then searches the tag.
6. For the deployed site, add the key as repo secret `TUMBLR_API_KEY` and, optionally, the blog as repo variable `TUMBLR_BLOG` (see README, Deploy). Re-run the workflow after changing them: values are baked in at build time.

The key is bundled into the client JS, so anyone can read it. A Tumblr consumer key is public by design for read-only use, but never put the secret here.

If the repo or user name differs from `blopeznet/pepper`, change the URLs above (the form allows editing the app later).

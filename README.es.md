# P.E.P.P.E.R

[🇬🇧 English](README.md) · 🇪🇸 Español

> [!IMPORTANT]
> **Proyecto personal sin ánimo de lucro, hecho solo para probar tecnologías.** No es un producto, no genera dinero y no es oficial: no tiene relación ni aval de Marvel, Disney, Fandom, Tumblr o ComicBook.com. Todas las marcas, textos e imágenes pertenecen a sus propietarios.

**Demo en vivo: <https://blopeznet.github.io/pepper/>**

Noticias de Marvel, una wiki de personajes con búsqueda por voz y una galería de fotos. Aplicación web responsive (móvil, tablet, escritorio) con temas claro/oscuro/Iron Man e interfaz en inglés y español, hecha con **Vue 3 + JavaScript + Vite**.

Es el port web de una app anterior en Xamarin.Forms (sigue disponible en el tag de git `xamarin-legacy`).

| | Escritorio | Móvil |
|---|---|---|
| Chat Pepper | <img src="docs/screenshots/es/desktop-chat.jpg" width="300"> | <img src="docs/screenshots/es/mobile-chat.jpg" width="130"> |
| Inicio | <img src="docs/screenshots/es/desktop-home.jpg" width="300"> | <img src="docs/screenshots/es/mobile-home.jpg" width="130"> |
| Búsqueda por voz | <img src="docs/screenshots/es/desktop-voice.jpg" width="300"> | <img src="docs/screenshots/es/mobile-voice.jpg" width="130"> |
| Detalle del personaje | <img src="docs/screenshots/es/desktop-detail.jpg" width="300"> | <img src="docs/screenshots/es/mobile-detail.jpg" width="130"> |
| Resumen (estilo cómic) | <img src="docs/screenshots/es/desktop-summary.jpg" width="300"> | <img src="docs/screenshots/es/mobile-summary.jpg" width="130"> |
| Galería en tarjetas | <img src="docs/screenshots/es/desktop-gallery.jpg" width="300"> | <img src="docs/screenshots/es/mobile-gallery.jpg" width="130"> |
| Visor de imágenes | <img src="docs/screenshots/es/desktop-lightbox.jpg" width="300"> | <img src="docs/screenshots/es/mobile-lightbox.jpg" width="130"> |

Tema Iron Man: <img src="docs/screenshots/en/desktop-ironman.jpg" width="420">


> La galería de Tumblr no aparece en las capturas a propósito: muestra publicaciones de otras personas.

## Funciones

| Función | Fuente | Notas |
| --- | --- | --- |
| Chat Pepper (inicio) | Reglas locales, sin modelo de IA | Conversación básica, búsqueda de personajes, últimas noticias; limitado a propósito |
| Navegación | Historial del router | Atrás/adelante, migas de pan, barra inferior tipo app (Pepper, RSS, Wiki, Tumblr) |
| Traducir al español | `Translator` de Chrome o Google Translate | Funciona en cualquier navegador |
| Búsqueda en la wiki y detalle de personaje | Marvel Database en Fandom (API MediaWiki) | Vista de detalle estructurada, ver abajo |
| Búsqueda por voz | Web Speech API | Botón de micrófono, idioma de reconocimiento EN/ES, búsqueda difusa ("spiderman" encuentra "Spider-Man"). Chrome, Edge, Safari |
| Lectura en voz alta | `speechSynthesis` | "Escuchar" lee el resumen del personaje |
| Noticias | Cualquier feed RSS vía [rss2json](https://rss2json.com) | Por defecto: feed Marvel de ComicBook.com, scroll infinito |
| Galería por tag | Tumblr API v2 `/tagged` | Búsqueda global como `tumblr.com/tagged/marvel`, con "cargar más". Opcional, solo necesita una API key |
| Inglés / español | i18n propio | Detección automática, selector en la cabecera. El contenido de wiki, noticias y Tumblr llega en inglés y se puede traducir |
| Tema claro / oscuro / auto | Variables CSS + `localStorage` | Sin parpadeo al cargar |
| Responsive | CSS grid, `clamp()`, safe areas | Barra de pestañas inferior en móvil, navegación de secciones fija, volver arriba |

**Eliminado respecto a la app Xamarin:** la API de desarrolladores de Marvel (discontinuada). Los datos de personajes salen ahora de la wiki.

### Vista de detalle del personaje

El artículo de Fandom se parsea (`parseArticle` en [`src/services/wiki.js`](src/services/wiki.js)) en lugar de volcar el HTML:

- **Cabecera:** portada (clic para ampliar), nombre en fuente de cómic, alias, datos clave y acciones (escuchar, compartir, abrir la fuente).
- **Cita** como bocadillo y **resumen** como caja de narración de cómic (Comic Neue; títulos en Bangers, ambas incluidas con `@fontsource`).
- **Ficha:** el infobox en tarjetas plegables, panel lateral fijo en escritorio.
- **Secciones** (History, Personality…) como acordeones con tiempo de lectura, "expandir todo" y navegación fija con indicador de sección actual.
- **Galería:** cada imagen del artículo pasa a ser una tarjeta con miniatura y la sección como etiqueta. Al pulsar se abre un visor: flechas, teclado, deslizar, zoom, tira de miniaturas y enlace al original.
- **Enlaces** (See Also, externos) como tarjetas. Se descartan las listas de notas al pie. La "power grid" de Fandom se redibuja como barras.

Atajos: `/` enfoca el buscador, `Esc` cierra el visor, `←` `→` cambian de imagen.

## Inicio rápido

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest (sin red)
npm run build      # salida en dist/
npm run preview    # sirve dist/
```

Requiere Node 18+.

## Configuración

Copia `.env.example` a `.env.local`. Todo es opcional.

| Variable | Por defecto | Para qué |
| --- | --- | --- |
| `VITE_TUMBLR_API_KEY` | vacío | **Consumer key** OAuth de Tumblr (no el secret). Activa la galería. Ver [docs/TUMBLR_APP.md](docs/TUMBLR_APP.md) |
| `VITE_TUMBLR_BLOG` | vacío | Blog público que se muestra con el tag vacío (`nombre`, `nombre.tumblr.com` o dominio propio) |
| `VITE_WIKI_URL` | `https://marvel.fandom.com` | Cualquier wiki MediaWiki/Fandom |
| `VITE_RSS_URL` | `https://comicbook.com/category/marvel/feed/` | Feed de noticias |
| `VITE_RSS2JSON_KEY` | vacío | Clave opcional de rss2json, evita el límite al hacer scroll en noticias |
| `VITE_BASE` | `/` | Ruta base pública (el CI usa `/<repo>/`) |

Los valores `VITE_*` se incluyen en el JavaScript público. La consumer key de Tumblr es pública por diseño en modo solo lectura; nunca pongas aquí un secret. Los archivos `.env*` están en `.gitignore`.

## Despliegue (GitHub Pages)

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) ejecuta los tests, construye y publica `dist/` en cada push a `main`/`master`.

1. **Settings → Pages → Source: GitHub Actions.**
2. Opcional (galería de Tumblr), en **Settings → Secrets and variables → Actions**: secret `TUMBLR_API_KEY`, variable `TUMBLR_BLOG`. Relanza el workflow tras cambiarlos: los valores se fijan al construir.

La web queda en `https://<usuario>.github.io/<repo>/`. El build copia `index.html` a `404.html` para que los enlaces directos (`/wiki/Spider-Man`) sobrevivan a una recarga. En otros hosts: construye sin `VITE_BASE` y añade una regla SPA hacia `index.html`.

## Regenerar las capturas

```bash
npm run build && npm run screenshots   # necesita Chrome (o el Chromium de Playwright) y red
```

Salen en `docs/screenshots/<idioma>/`. El reconocimiento de voz está simulado para poder mostrar el micrófono sin interfaz.

## Estructura y documentación

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): módulos, flujo de datos, parser de artículos, i18n, tema, despliegue (en inglés).
- [docs/TUMBLR_APP.md](docs/TUMBLR_APP.md): valores para registrar la app en Tumblr.
- [CLAUDE.md](CLAUDE.md): notas para asistentes de IA que trabajen en este repo.

## Equivalencias con la app Xamarin

| Xamarin | Vue |
| --- | --- |
| `Xam.Wikia` + `WikiaApiService` | `src/services/wiki.js` |
| `Xam.Rss` + `LoadRss` | `src/services/rss.js`, `composables/useNews.js` |
| `Xam.Tumblr` + `TumblrApiService` | `src/services/tumblr.js` |
| `Xam.Marvelous` + `MarvelApiService` | eliminado |
| `MainViewModel` (singleton) | composables + estado por vista |
| `Views/*.xaml` | `src/views/*.vue`, `src/components/*.vue` |
| Plugin `Connectivity` | `composables/useOnline.js` |
| WebView con CSS local | HTML parseado y sanitizado, estilos de cómic en `assets/detail.css` |

## Límites conocidos

- "Traducir" usa el traductor integrado de Chrome si el modelo ya está instalado; si no, envía el texto de la página al endpoint no oficial de Google, que puede dejar de funcionar.
- Las noticias pasan por un conversor de terceros (rss2json, con límites en el plan gratuito).
- Las páginas de Fandom pueden ser grandes (algunas llegan a ~1 MB de HTML).
- La búsqueda por tag de Tumblr devuelve 20 posts por llamada de cualquier tipo; solo se muestran los que tienen imágenes, así que una página puede traer pocas (usa "Cargar más").

## Créditos y licencias

- Texto e imágenes de artículos: colaboradores de [Marvel Database](https://marvel.fandom.com), CC-BY-SA; las imágenes son © de sus propietarios.
- Fuentes: [Bangers](https://fonts.google.com/specimen/Bangers) y [Comic Neue](https://fonts.google.com/specimen/Comic+Neue), SIL Open Font License.
- Librerías: Vue, vue-router, Vite, DOMPurify, Vitest, Playwright.
- Todavía no se ha añadido un archivo de licencia a este repositorio.

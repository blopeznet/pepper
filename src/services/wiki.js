// Marvel Database (Fandom/MediaWiki) client: search, article fetch, HTML cleaning and parsing into structured data.
// Pipeline: getArticle -> cleanArticleHtml (sanitize + fix markup) -> parseArticle (hero/lead/facts/sections/gallery/links).
import DOMPurify from 'dompurify'
import { config } from './config'
import { getJson } from './http'

// '/pepper' on GitHub Pages, '' at the domain root
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

const api = (params) => {
  const qs = new URLSearchParams({ format: 'json', origin: '*', ...params })
  return `${config.wikiUrl}/api.php?${qs}`
}

/** "Peter Parker (Earth-616)" -> { name: "Peter Parker", universe: "Earth-616" } */
export function splitTitle(title = '') {
  const m = title.match(/^(.*?)\s*\(([^)]+)\)\s*$/)
  return m ? { name: m[1], universe: m[2] } : { name: title, universe: '' }
}

/** Fandom thumbs are tiny (130-180px): ask the CDN for a bigger one, never a smaller one. */
export function upscaleThumb(src = '', width = 480) {
  return src.replace(/scale-to-width-down\/(\d+)/, (m, w) => `scale-to-width-down/${Math.max(Number(w), width)}`)
}

const THUMB_PARAMS = { prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '160' }

function mapPages(data) {
  return Object.values(data.query?.pages || {})
    .sort((a, b) => a.index - b.index)
    .map((p) => ({
      id: p.pageid,
      title: p.title,
      thumb: p.thumbnail?.source || '',
      ...splitTitle(p.title)
    }))
}

/**
 * Suggestions with thumbnail, ordered by relevance.
 * Prefix search first; if empty (e.g. voice said "spiderman" for "Spider-Man") fall back to full-text search.
 */
export async function searchWiki(term, { signal, limit = 8 } = {}) {
  const q = term.trim()
  if (!q) return []
  const prefix = mapPages(
    await getJson(
      api({ action: 'query', generator: 'prefixsearch', gpssearch: q, gpslimit: String(limit), ...THUMB_PARAMS }),
      { signal }
    )
  )
  if (prefix.length) return prefix
  return mapPages(
    await getJson(
      api({
        action: 'query',
        generator: 'search',
        gsrsearch: q,
        gsrnamespace: '0',
        gsrlimit: String(limit),
        ...THUMB_PARAMS
      }),
      { signal }
    )
  )
}

// wiki namespaces the app can't render; other titles may contain ':' too ("Spider-Man: ...")
const NAMESPACE = /^(category|file|template|user|special|help|talk|mediawiki|forum|module|blog|message_wall|marvel_database|[a-z_]+_talk)(:|%3A)/i

/**
 * Make fandom HTML safe and usable inside the app:
 * sanitize, un-lazy images, route internal links through vue-router, drop edit links.
 */
export function cleanArticleHtml(html) {
  const safe = DOMPurify.sanitize(html, {
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe', 'svg', 'use'],
    FORBID_ATTR: ['style', 'onclick']
  })
  const doc = new DOMParser().parseFromString(safe, 'text/html')

  // .info-icon links wrap an <svg> that renders as a 300x150 blank box
  // footnote marks like [160] only add noise to the comic text
  doc.querySelectorAll('sup.reference').forEach((n) => n.remove())
  doc
    .querySelectorAll('.mw-editsection, .noprint, .navbox, .info-icon, ol.references, .reflist, .mw-references-wrap, script, noscript')
    .forEach((n) => n.remove())

  doc.querySelectorAll('img').forEach((img) => {
    const real = img.getAttribute('data-src')
    if (real) img.setAttribute('src', real)
    img.removeAttribute('data-src')
    const inInfobox = Boolean(img.closest('.portable-infobox'))
    // disambiguation pages show their main image across the whole column
    const fullWidth = Boolean(img.closest('.disambiguation_main_version_image'))
    img.setAttribute('src', upscaleThumb(img.getAttribute('src'), fullWidth ? 1200 : inInfobox ? 640 : 480))
    img.setAttribute('loading', 'lazy')
    img.setAttribute('decoding', 'async')
    img.removeAttribute('width')
    img.removeAttribute('height')
  })

  // footnote list is removed above, so its heading would be left dangling
  doc.querySelectorAll('#References, #Footnotes').forEach((n) => (n.closest('h2,h3,h4') || n).remove())

  // empty captions leave blank gaps
  doc.querySelectorAll('figcaption').forEach((c) => {
    if (!c.textContent.trim()) c.remove()
  })

  doc.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href')
    const m = href.match(/^(?:https?:\/\/[^/]+)?\/wiki\/([^#?]+)/)
    if (m && !NAMESPACE.test(m[1])) {
      a.setAttribute('data-to', `/wiki/${m[1]}`)
      a.setAttribute('href', BASE + `/wiki/${m[1]}`)
      a.setAttribute('data-internal', '1')
    } else if (/^https?:/.test(href) || href.startsWith('/')) {
      const abs = href.startsWith('/') ? config.wikiUrl + href : href
      a.setAttribute('href', abs)
      a.setAttribute('target', '_blank')
      a.setAttribute('rel', 'noopener noreferrer')
    }
  })

  return doc.body.innerHTML
}

const clean = (str = '') => str.replace(/\s+/g, ' ').replace(/\[\d+\]/g, '').trim()
const textOf = (el) => clean(el?.textContent || '')
const isEmpty = (el) => !textOf(el) && !el.querySelector('img, table')
const slug = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const LINK_SECTION = /^(see also|links and references|external links)$/i
const JUNK_SECTION = /^(references|footnotes)$/i

/**
 * Tag article lists so the CSS can draw each item as a card (nested lists included: cards inside cards).
 * Short flat lists get a multi-column grid; an item with a single link is clickable as a whole.
 */
function cardLists(node) {
  const lists = [...(node.matches('ul, ol') ? [node] : []), ...node.querySelectorAll('ul, ol')]
  for (const list of lists) {
    if (list.parentElement?.closest('table')) continue
    const items = [...list.children].filter((c) => c.matches('li'))
    if (!items.length) continue
    list.classList.add('card-list')
    if (items.every((li) => !li.querySelector('ul, ol') && textOf(li).length <= 60)) list.classList.add('card-list--grid')
    items.forEach((li) => {
      const links = li.querySelectorAll('a[href]')
      if (links.length === 1 && !li.querySelector('ul, ol')) li.classList.add('card-link')
    })
  }
}

function figureToItem(fig, label) {
  const img = fig.querySelector('img')
  if (!img) return null
  const src = img.getAttribute('src') || ''
  if (!src || src.startsWith('data:')) return null
  const caption = textOf(fig.querySelector('figcaption')) || clean(img.getAttribute('alt') || '')
  return {
    id: src,
    thumb: upscaleThumb(src, 480),
    full: upscaleThumb(src, 1400),
    original: img.closest('a')?.getAttribute('href') || '',
    caption,
    tag: label
  }
}

function readFacts(aside) {
  const readItem = (el) => {
    const val = el.querySelector('.pi-data-value')
    const label = textOf(el.querySelector('.pi-data-label'))
    if (!val || !label) return null
    val.querySelectorAll('sup.reference, .mw-collapsible-toggle').forEach((n) => n.remove())
    if (!textOf(val) && !val.querySelector('img')) return null
    return { label, html: val.innerHTML.trim(), text: textOf(val) }
  }
  const groups = []
  const general = [...aside.children].filter((c) => c.matches('.pi-data')).map(readItem).filter(Boolean)
  if (general.length) groups.push({ key: 'basic', title: '', items: general }) // key = i18n label (wiki.basic)
  aside.querySelectorAll(':scope > section.pi-group').forEach((sec) => {
    const items = [...sec.querySelectorAll('.pi-data')].map(readItem).filter(Boolean)
    if (items.length) groups.push({ title: textOf(sec.querySelector('.pi-header')) || 'More', items })
  })
  return groups
}

/**
 * Turns the (already cleaned) article HTML into structured data the UI can lay out:
 * hero cover, quote, lead description, fact groups, text sections, a flat image gallery, link cards.
 * Unknown page shapes (disambiguation, comics...) degrade to a single "article" section (i18n key wiki.article).
 */
export function parseArticle(html) {
  const doc = new DOMParser().parseFromString(`<div id="r">${html}</div>`, 'text/html')
  const wrap = doc.getElementById('r')
  const root = wrap.querySelector('.mw-parser-output') || wrap
  const out = { alias: '', covers: [], quote: '', lead: '', description: '', facts: [], sections: [], gallery: [], links: [] }

  const aside = root.querySelector('aside.portable-infobox')
  if (aside) {
    out.alias = textOf(aside.querySelector('.pi-title'))
    out.facts = readFacts(aside)
    aside.querySelectorAll('figure.pi-image').forEach((f) => {
      const it = figureToItem(f, 'Portada')
      if (it) out.covers.push(it)
    })
    aside.remove()
  }

  const lead = []
  const sections = []
  let cur = null
  for (const el of [...root.children]) {
    if (el.matches('.mw-empty-elt') || isEmpty(el)) continue
    if (el.matches('h2')) {
      cur = { id: slug(textOf(el)) || `s${sections.length}`, title: textOf(el), nodes: [] }
      sections.push(cur)
    } else if (cur) cur.nodes.push(el)
    else lead.push(el)
  }

  const gallerySeen = new Set(out.covers.map((c) => c.id))
  const pull = (nodes, sectionTitle) => {
    let sub = ''
    for (const node of nodes) {
      const hits = [...(node.matches('h3, h4, figure') ? [node] : []), ...node.querySelectorAll('h3, h4, figure')]
      for (const el of hits) {
        if (el.matches('h3, h4')) {
          sub = textOf(el)
        } else {
          const it = figureToItem(el, sub || sectionTitle)
          if (it && !gallerySeen.has(it.id)) {
            gallerySeen.add(it.id)
            out.gallery.push(it)
          }
          el.remove()
        }
      }
    }
  }

  // lead: quote bubble + description paragraphs
  pull(lead, 'Resumen')
  const quoteEl = lead.find((n) => n.matches('.md-quote, blockquote'))
  if (quoteEl) out.quote = quoteEl.innerHTML.trim()
  // only prose goes in the comic "summary" box; lists/tables/divs before the first heading become an "article" section
  const paras = lead.filter((n) => n !== quoteEl && n.matches('p') && !isEmpty(n))
  const extras = lead.filter((n) => n !== quoteEl && !n.matches('p') && !isEmpty(n))
  out.lead = paras.map((n) => n.outerHTML).join('')
  out.description = paras.map((n) => textOf(n)).join(' ')
  if (extras.length) sections.unshift({ id: 'article', key: 'article', title: '', nodes: extras })

  for (const sec of sections) {
    if (JUNK_SECTION.test(sec.title)) continue
    if (LINK_SECTION.test(sec.title)) {
      sec.nodes.forEach((n) =>
        n.querySelectorAll('li').forEach((li) => {
          const a = li.querySelector('a[href]')
          if (!a) return
          const internal = a.hasAttribute('data-internal')
          out.links.push({
            label: textOf(li),
            href: internal ? a.getAttribute('data-to') : a.getAttribute('href'),
            internal,
            group: sec.title
          })
        })
      )
      continue
    }
    pull(sec.nodes, sec.title)
    const nodes = sec.nodes.filter((n) => !isEmpty(n))
    if (!nodes.length) continue
    nodes.forEach(cardLists)
    const body = nodes.map((n) => n.outerHTML).join('')
    out.sections.push({
      id: sec.id,
      key: sec.key, // set for generated sections whose title is an i18n label
      title: sec.title,
      html: body,
      minutes: Math.max(1, Math.round(nodes.map(textOf).join(' ').split(' ').length / 220))
    })
  }

  if (!out.lead && !out.sections.length) {
    out.sections.push({ id: 'article', key: 'article', title: '', html: root.innerHTML, minutes: 1 })
  }
  return out
}

export async function getArticle(title, { signal } = {}) {
  const data = await getJson(
    api({
      action: 'parse',
      page: title,
      prop: 'text',
      redirects: '1',
      disableeditsection: '1',
      disabletoc: '1'
    }),
    { signal }
  )
  if (data.error) throw new Error('err.wikiNotFound')
  const parsed = parseArticle(cleanArticleHtml(data.parse.text['*']))
  const meta = splitTitle(data.parse.title)
  return {
    title: data.parse.title,
    url: `${config.wikiUrl}/wiki/${encodeURIComponent(data.parse.title.replace(/ /g, '_'))}`,
    ...meta,
    ...parsed
  }
}

// RSS feed -> JSON through rss2json (feeds rarely send CORS headers). Errors are i18n keys (err.*).
import { config } from './config'
import { getJson } from './http'

const IMG_RE = /<img[^>]+src=["']([^"']+)["']/i

export function firstImage(html = '') {
  const m = html.match(IMG_RE)
  return m ? m[1] : ''
}

export function stripHtml(html = '') {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

/** RSS -> JSON via rss2json (feeds rarely send CORS headers). */
export async function loadFeed(url = config.rssUrl, { signal } = {}) {
  const data = await getJson(
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`,
    { signal }
  )
  if (data.status !== 'ok') throw new Error('err.feed')
  return {
    title: data.feed.title,
    items: data.items.map((it, i) => ({
      id: it.guid || String(i),
      title: it.title,
      link: it.link,
      date: it.pubDate,
      author: it.author,
      image: it.thumbnail || it.enclosure?.link || firstImage(it.content || it.description),
      summary: stripHtml(it.description).slice(0, 220),
      html: it.content || it.description || ''
    }))
  }
}

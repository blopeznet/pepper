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

/** WordPress-style paging; feeds that ignore it just repeat items (useNews then stops asking). */
export const pageUrl = (url, page) => (page > 1 ? `${url}${url.includes('?') ? '&' : '?'}paged=${page}` : url)

/** RSS -> JSON via rss2json (feeds rarely send CORS headers). */
export async function loadFeed(url = config.rssUrl, { signal, page = 1 } = {}) {
  const key = config.rss2jsonKey ? `&api_key=${encodeURIComponent(config.rss2jsonKey)}` : ''
  // the view only says "try later" (rate limit, offline...), no technical detail
  const data = await getJson(
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(pageUrl(url, page))}${key}`,
    { signal }
  ).catch(() => {
    throw new Error('err.feed')
  })
  if (data.status !== 'ok') throw new Error('err.feed')
  return {
    title: data.feed.title,
    items: data.items.map((it, i) => ({
      id: it.guid || String(i),
      title: stripHtml(it.title),
      link: it.link,
      date: it.pubDate,
      author: it.author,
      image: it.thumbnail || it.enclosure?.link || firstImage(it.content || it.description),
      summary: stripHtml(it.description).slice(0, 220),
      html: it.content || it.description || ''
    }))
  }
}

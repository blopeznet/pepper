// Tumblr API v2 client (read-only, API key only). Tag search is global (/v2/tagged); an optional blog can be shown without tag.
// Posts are requested as NPF (npf=true) and images are read from legacy `photos`, NPF `content` and reblog `trail`.
import { config, tumblrEnabled } from './config'
import { getJson } from './http'

/** "some-post-slug" url -> "Some post slug" */
export function titleFromUrl(url = '') {
  const slug = url.split('?')[0].replace(/\/$/, '').split('/').pop() || ''
  const text = slug.replace(/-/g, ' ')
  return text ? text[0].toUpperCase() + text.slice(1) : ''
}

/**
 * Accepts "name", "name.tumblr.com", "https://name.tumblr.com/" or a custom domain.
 * Returns the blog identifier for the API: "name.tumblr.com" or "custom.domain".
 */
export function blogIdentifier(value = '') {
  const host = value.trim().replace(/^https?:\/\//i, '').split(/[/?#]/)[0].toLowerCase()
  if (!host) return ''
  return host.includes('.') ? host : `${host}.tumblr.com`
}

// HTTP status -> i18n key (translated in the view, see i18n/*.js `err.tumblr`)
const FRIENDLY = { 401: 'err.tumblr.401', 403: 'err.tumblr.403', 404: 'err.tumblr.404', 429: 'err.tumblr.429' }

const API = 'https://api.tumblr.com/v2'

async function call(url, signal) {
  try {
    return await getJson(url, { signal })
  } catch (e) {
    if (FRIENDLY[e.status]) throw new Error(FRIENDLY[e.status])
    throw e
  }
}

const pickThumb = (sizes = []) => (sizes.find((m) => m.width <= 500) || sizes[sizes.length - 1] || sizes[0] || {}).url

const imageBlocks = (blocks = []) =>
  blocks.filter((b) => b.type === 'image' && b.media?.length).map((b) => ({ url: b.media[0].url, thumb: pickThumb(b.media) }))

/**
 * Flat photo list of a post. Handles:
 * - legacy photo posts (`photos`)
 * - NPF posts (`content` image blocks), plus reblogs, whose images live in `trail[].content`
 */
function photosOf(post) {
  if (Array.isArray(post.photos) && post.photos.length) {
    return post.photos.map((p) => ({
      url: p.original_size.url,
      thumb: pickThumb([...(p.alt_sizes || [])].sort((a, b) => b.width - a.width)) || p.original_size.url
    }))
  }
  return [...imageBlocks(post.content), ...(post.trail || []).flatMap((t) => imageBlocks(t.content))]
}

export function postsToItems(posts) {
  return posts.flatMap((post) =>
    photosOf(post).map((p, i) => ({
      id: `${post.id_string || post.id}-${i}`,
      url: p.url,
      thumb: p.thumb,
      title: post.summary || titleFromUrl(post.post_url),
      blog: post.blog_name || post.blog?.name || '',
      link: post.post_url
    }))
  )
}

/**
 * Photos from Tumblr (API v2, needs key).
 * - with `tag`: global search like https://www.tumblr.com/tagged/<tag> (/v2/tagged); any post with images counts
 * - without tag: latest photos of the configured blog (VITE_TUMBLR_BLOG)
 * Returns { photos, next } where `next` is the `before` cursor for the following page (or null).
 */
export async function loadPhotos(tag, { signal, before } = {}) {
  if (!tumblrEnabled()) return { photos: [], next: null }
  if (tag) {
    // npf=true: modern posts (app/editor) otherwise come back as legacy "text" posts with HTML bodies
    const qs = new URLSearchParams({ tag, api_key: config.tumblrKey, limit: '20', npf: 'true' })
    if (before) qs.set('before', before)
    const data = await call(`${API}/tagged?${qs}`, signal)
    const posts = Array.isArray(data.response) ? data.response : []
    const last = posts[posts.length - 1]
    // featured tags paginate by featured_timestamp
    const cursor = last ? last.featured_timestamp || last.timestamp : null
    return { photos: postsToItems(posts), next: posts.length >= 20 ? cursor : null }
  }
  if (!config.tumblrBlog) return { photos: [], next: null }
  const qs = new URLSearchParams({ api_key: config.tumblrKey, type: 'photo', limit: '50' })
  const data = await call(`${API}/blog/${blogIdentifier(config.tumblrBlog)}/posts/photo?${qs}`, signal)
  return { photos: postsToItems(data.response?.posts || []), next: null }
}

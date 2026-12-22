// Build-time configuration from VITE_* env vars (see .env.example). Values are bundled into the public JS: never put secrets here.
const env = import.meta.env

export const config = {
  wikiUrl: (env.VITE_WIKI_URL || 'https://marvel.fandom.com').replace(/\/$/, ''),
  rssUrl: env.VITE_RSS_URL || 'https://comicbook.com/category/marvel/feed/',
  rss2jsonKey: env.VITE_RSS2JSON_KEY || '',
  tumblrKey: env.VITE_TUMBLR_API_KEY || '',
  tumblrBlog: env.VITE_TUMBLR_BLOG || ''
}

// the key alone is enough: tag search is global (/v2/tagged); the blog is optional (used when no tag is given)
export const tumblrEnabled = () => Boolean(config.tumblrKey)

/**
 * Pepper chat state (module-level: the conversation survives navigation).
 * Bot messages keep i18n keys so they follow the language switch.
 */
import { ref } from 'vue'
import { detectIntent } from '../services/chat'
import { searchWiki } from '../services/wiki'
import { useNews } from './useNews'

const messages = ref([{ id: 0, from: 'bot', key: 'chat.hello' }])
const typing = ref(false)
let nextId = 1

const push = (msg) => messages.value.push({ id: nextId++, ...msg })
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

async function answer(text) {
  const { intent, query } = detectIntent(text)
  if (intent === 'search') {
    const found = await searchWiki(query, { limit: 4 })
    if (!found.length) return { key: 'chat.notFound', params: { q: query } }
    return {
      key: 'chat.found',
      params: { q: query },
      links: found.map((p) => ({ to: `/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`, label: p.title, thumb: p.thumb }))
    }
  }
  if (intent === 'news') {
    const { feed, load } = useNews()
    await load()
    if (!feed.value) return { key: 'chat.fail' }
    return {
      key: 'chat.news',
      links: feed.value.items.slice(0, 3).map((n, i) => ({ to: `/news/${i}`, label: n.title, thumb: n.image }))
    }
  }
  if (intent === 'gallery') return { key: 'chat.gallery', links: [{ to: '/gallery', labelKey: 'app.gallery' }] }
  return { key: `chat.${intent}` }
}

export function useChat() {
  async function send(text) {
    const clean = text.trim()
    if (!clean || typing.value) return
    push({ from: 'me', text: clean })
    typing.value = true
    try {
      const [reply] = await Promise.all([answer(clean), pause(500)])
      push({ from: 'bot', ...reply })
    } catch {
      push({ from: 'bot', key: 'chat.fail' })
    } finally {
      typing.value = false
    }
  }
  return { messages, typing, send }
}

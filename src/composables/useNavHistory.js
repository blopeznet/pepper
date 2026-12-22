/**
 * In-app navigation history, mirrored from the router: drives back/forward buttons and breadcrumbs.
 * Entries are keyed by vue-router's `history.state.position`, so browser buttons stay in sync.
 * Persisted in sessionStorage to survive reloads.
 */
import { computed, ref } from 'vue'

const KEY = 'pepper-trail'

const load = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

/** Pure reducer. `hasForward` false means the browser has nothing ahead, so later entries are gone. */
export function record(entries, entry, hasForward) {
  const kept = entries.filter((e) => e.pos !== entry.pos && (hasForward || e.pos < entry.pos))
  return [...kept, entry].sort((a, b) => a.pos - b.pos)
}

const saved = load()
const entries = ref(saved.entries || [])
const position = ref(saved.position || 0)
const lastWiki = ref(saved.lastWiki || '')

export function trackNavigation(router) {
  router.afterEach((to, from, failure) => {
    if (failure) return
    const pos = window.history.state?.position ?? 0
    const entry = { pos, path: to.fullPath, name: to.name, title: String(to.params.title || '') }
    entries.value = record(entries.value, entry, Boolean(window.history.state?.forward))
    position.value = pos
    if (to.name === 'wiki') lastWiki.value = to.fullPath
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ entries: entries.value, position: pos, lastWiki: lastWiki.value }))
    } catch {}
  })
}

export function useNavHistory() {
  const trail = computed(() => entries.value.filter((e) => e.pos <= position.value))
  const canBack = computed(() => entries.value.some((e) => e.pos === position.value - 1))
  const canForward = computed(() => entries.value.some((e) => e.pos === position.value + 1))
  return { trail, position, canBack, canForward, lastWiki }
}

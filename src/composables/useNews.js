/**
 * Shared RSS state (module-level on purpose): HomeView loads the feed, NewsView reads items by index
 * from the same cache. `load(true)` forces a refetch, `loadMore()` appends the next feed page.
 */
import { ref } from 'vue'
import { loadFeed } from '../services/rss'

// Shared across views so the detail page can read what Home loaded.
const feed = ref(null)
const loading = ref(false)
const error = ref('')
const loadingMore = ref(false)
const moreError = ref('')
const hasMore = ref(true)
let page = 1

export function useNews() {
  async function load(force = false) {
    if (feed.value && !force) return
    loading.value = true
    error.value = ''
    try {
      feed.value = await loadFeed()
      page = 1
      hasMore.value = true
      moreError.value = ''
    } catch (e) {
      error.value = e.message || 'Error'
    } finally {
      loading.value = false
    }
  }

  async function loadMore() {
    if (!feed.value || !hasMore.value || loading.value || loadingMore.value) return
    loadingMore.value = true
    moreError.value = ''
    const current = feed.value
    try {
      const res = await loadFeed(undefined, { page: page + 1 })
      if (feed.value !== current) return // refreshed meanwhile
      const seen = new Set(current.items.map((i) => i.id))
      const fresh = res.items.filter((i) => !seen.has(i.id))
      // appended at the end so /news/:index links stay valid
      feed.value = { ...current, items: [...current.items, ...fresh] }
      page += 1
      hasMore.value = fresh.length > 0
    } catch (e) {
      moreError.value = e.message || 'Error'
    } finally {
      loadingMore.value = false
    }
  }
  return { feed, loading, error, load, loadingMore, moreError, hasMore, loadMore }
}

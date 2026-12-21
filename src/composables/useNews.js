/**
 * Shared RSS state (module-level on purpose): HomeView loads the feed, NewsView reads items by index
 * from the same cache. `load(true)` forces a refetch.
 */
import { ref } from 'vue'
import { loadFeed } from '../services/rss'

// Shared across views so the detail page can read what Home loaded.
const feed = ref(null)
const loading = ref(false)
const error = ref('')

export function useNews() {
  async function load(force = false) {
    if (feed.value && !force) return
    loading.value = true
    error.value = ''
    try {
      feed.value = await loadFeed()
    } catch (e) {
      error.value = e.message || 'Error'
    } finally {
      loading.value = false
    }
  }
  return { feed, loading, error, load }
}

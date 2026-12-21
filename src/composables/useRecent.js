/** Recent wiki searches, persisted in localStorage (max 6, newest first, no duplicates by title). */
import { ref } from 'vue'

const KEY = 'pepper-recent'
const MAX = 6

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

const items = ref(load())

export function useRecent() {
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items.value))
    } catch {}
  }
  function add(entry) {
    items.value = [entry, ...items.value.filter((e) => e.title !== entry.title)].slice(0, MAX)
    save()
  }
  function clear() {
    items.value = []
    save()
  }
  return { items, add, clear }
}

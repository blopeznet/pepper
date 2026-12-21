/**
 * useAsync(fn): run an abortable async function and expose { data, error, loading, run }.
 * Calling run() again aborts the previous call (latest wins); the pending call is aborted on unmount.
 * `fn` receives its arguments plus `{ signal }` as the last parameter. `error` holds the message (may be an i18n key).
 */
import { ref, onBeforeUnmount } from 'vue'

/** Run an abortable async fn, expose loading/error/data. Latest call wins. */
export function useAsync(fn) {
  const data = ref(null)
  const error = ref('')
  const loading = ref(false)
  let ctrl

  async function run(...args) {
    ctrl?.abort()
    ctrl = new AbortController()
    const mine = ctrl
    loading.value = true
    error.value = ''
    try {
      const res = await fn(...args, { signal: mine.signal })
      if (mine === ctrl) data.value = res
      return res
    } catch (e) {
      if (e.name !== 'AbortError' && mine === ctrl) error.value = e.message || 'Error'
    } finally {
      if (mine === ctrl) loading.value = false
    }
  }

  onBeforeUnmount(() => ctrl?.abort())
  return { data, error, loading, run }
}

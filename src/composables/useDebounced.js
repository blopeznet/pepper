/** useDebounced(ref, delay): a ref that follows `source` after it stopped changing for `delay` ms. */
import { ref, watch } from 'vue'

export function useDebounced(source, delay = 250) {
  const out = ref(source.value)
  let t
  watch(source, (v) => {
    clearTimeout(t)
    t = setTimeout(() => (out.value = v), delay)
  })
  return out
}

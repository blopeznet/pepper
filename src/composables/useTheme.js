/**
 * Theme mode: 'auto' (follow the OS) | 'light' | 'dark' | 'ironman' (dark red and gold). Persisted in localStorage.
 * Applied as <html data-theme>; 'auto' removes the attribute so CSS falls back to prefers-color-scheme.
 * index.html applies the saved value before first paint to avoid a flash.
 */
import { ref, watchEffect } from 'vue'

const KEY = 'pepper-theme'
const ORDER = ['auto', 'light', 'dark', 'ironman']

const read = () => {
  try {
    const v = localStorage.getItem(KEY)
    return ORDER.includes(v) ? v : 'auto'
  } catch {
    return 'auto'
  }
}

// module-level: one shared theme for the whole app
const mode = ref(read())

function apply(m) {
  const root = document.documentElement
  if (m === 'auto') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', m)
  const dark = m === 'dark' || (m === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', m === 'ironman' ? '#1c0a0b' : dark ? '#0f1117' : '#f5f6fa')
}

let started = false
export function useTheme() {
  if (!started && typeof document !== 'undefined') {
    started = true
    watchEffect(() => {
      apply(mode.value)
      try {
        localStorage.setItem(KEY, mode.value)
      } catch {}
    })
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => apply(mode.value))
  }
  const cycle = () => (mode.value = ORDER[(ORDER.indexOf(mode.value) + 1) % ORDER.length])
  return { mode, cycle }
}

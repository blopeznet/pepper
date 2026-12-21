/**
 * Tiny i18n (no dependency): two locales, reactive, persisted.
 *
 *   const { t, tHtml, locale, setLocale } = useI18n()
 *   t('home.news')                     // plain text
 *   t('common.showMore', { n: 5 })     // {n} placeholders
 *   tHtml('gallery.noResultsTag', { tag })  // for v-html: params are HTML-escaped, message markup is trusted
 *
 * Unknown keys return the key itself, so `t(error.message)` shows raw errors (e.g. "HTTP 500") unchanged
 * and translates the ones services throw as keys (e.g. "err.tumblr.404").
 */
import { ref } from 'vue'
import en from './en'
import es from './es'

export const messages = { en, es }
export const LOCALES = Object.keys(messages)
const KEY = 'pepper-lang'

function detect() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved && messages[saved]) return saved
  } catch {}
  const nav = typeof navigator !== 'undefined' ? navigator.language || 'en' : 'en'
  return nav.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export const locale = ref(detect())

// <html lang> and <meta name="description"> follow the active language
function applyToDocument() {
  if (typeof document === 'undefined') return
  document.documentElement.lang = locale.value
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('app.description'))
}

const lookup = (tree, key) => key.split('.').reduce((node, part) => (node == null ? node : node[part]), tree)
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export function t(key, params) {
  // reading locale.value inside t() makes templates reactive to language changes
  const msg = lookup(messages[locale.value], key) ?? lookup(messages.en, key)
  if (typeof msg !== 'string') return key
  return msg.replace(/\{(\w+)\}/g, (m, name) => (params && name in params ? params[name] : m))
}

export function tHtml(key, params = {}) {
  const safe = Object.fromEntries(Object.entries(params).map(([k, v]) => [k, escapeHtml(v)]))
  return t(key, safe)
}

export function setLocale(next) {
  if (!messages[next]) return
  locale.value = next
  applyToDocument()
  try {
    localStorage.setItem(KEY, next)
  } catch {}
}

export const useI18n = () => ({ t, tHtml, locale, setLocale, LOCALES })

applyToDocument()

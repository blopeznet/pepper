/**
 * English -> Spanish with Chrome's built-in, on-device Translator API (desktop Chrome 138+).
 * Translates text nodes in place inside `[data-tr]` elements of a scope, so links and layout survive.
 * Content added later (infinite scroll, "show more") is picked up while the translation is on.
 */
import { onBeforeUnmount, ref, watch } from 'vue'
import { locale } from '../i18n'

export const translatorSupported = () => typeof self !== 'undefined' && 'Translator' in self

/** Text nodes with letters inside the `[data-tr]` elements of `scope`, in document order, no repeats. */
export function textNodes(scope) {
  const found = new Set()
  const marked = [...(scope.matches?.('[data-tr]') ? [scope] : []), ...scope.querySelectorAll('[data-tr]')]
  for (const el of marked) {
    const walker = el.ownerDocument.createTreeWalker(el, 4 /* SHOW_TEXT */)
    while (walker.nextNode()) if (/\p{L}{2}/u.test(walker.currentNode.nodeValue)) found.add(walker.currentNode)
  }
  return [...found]
}

// one translator per page load: creating it may download the model
let translator
const cache = new Map()

export function useTranslate(selector) {
  const status = ref('off') // off | preparing | working | on | error
  const progress = ref(0)
  const originals = new Map()
  let observer
  let run = 0

  async function translatePending(scope, id) {
    status.value = 'working'
    const nodes = textNodes(scope).filter((n) => !originals.has(n))
    for (const [i, node] of nodes.entries()) {
      const source = node.nodeValue
      const text = source.trim()
      if (!cache.has(text)) cache.set(text, await translator.translate(text))
      if (id !== run) return
      originals.set(node, source)
      node.nodeValue = source.replace(text, () => cache.get(text))
      progress.value = Math.round(((i + 1) / nodes.length) * 100)
    }
    status.value = 'on'
  }

  async function start() {
    const id = ++run
    progress.value = 0
    status.value = 'preparing'
    try {
      // must be called right from the click: downloading the model needs a user gesture
      translator ||= await self.Translator.create({
        sourceLanguage: 'en',
        targetLanguage: 'es',
        monitor: (m) => m.addEventListener('downloadprogress', (e) => (progress.value = Math.round(e.loaded * 100)))
      })
      const scope = document.querySelector(selector)
      if (id !== run || !scope) return
      let queue = Promise.resolve()
      const enqueue = () =>
        (queue = queue.then(() => id === run && translatePending(scope, id)).catch(() => {
          if (id === run) status.value = 'error'
        }))
      observer = new MutationObserver(enqueue)
      observer.observe(scope, { childList: true, subtree: true })
      await enqueue()
    } catch {
      if (id === run) status.value = 'error'
    }
  }

  function stop() {
    run++
    observer?.disconnect()
    originals.forEach((source, node) => (node.nodeValue = source))
    originals.clear()
    status.value = 'off'
  }

  watch(locale, stop)
  onBeforeUnmount(stop)
  return { status, progress, start, stop }
}

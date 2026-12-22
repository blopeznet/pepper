/**
 * English -> Spanish, on demand. Uses Chrome's on-device Translator when its model is already there,
 * otherwise Google's public (unofficial) translate endpoint, so it works in any browser.
 * Translates text nodes in place inside `[data-tr]` elements of a scope, so links and layout survive.
 * Content added later (infinite scroll, "show more") is picked up while the translation is on.
 */
import { onBeforeUnmount, ref, watch } from 'vue'
import { locale } from '../i18n'
import { createTranslator } from '../services/translate'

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

let translator
const cache = new Map()
const BATCH = 40

export function useTranslate(selector) {
  const status = ref('off') // off | working | on | error
  const progress = ref(0)
  const originals = new Map()
  let observer
  let run = 0

  async function translatePending(scope, id) {
    status.value = 'working'
    const nodes = textNodes(scope).filter((n) => !originals.has(n))
    for (let i = 0; i < nodes.length; i += BATCH) {
      const batch = nodes.slice(i, i + BATCH)
      const missing = [...new Set(batch.map((n) => n.nodeValue.trim()))].filter((text) => !cache.has(text))
      if (missing.length) (await translator(missing)).forEach((out, j) => cache.set(missing[j], out))
      if (id !== run) return
      for (const node of batch) {
        const source = node.nodeValue
        originals.set(node, source)
        node.nodeValue = source.replace(source.trim(), () => cache.get(source.trim()))
      }
      progress.value = Math.round(((i + batch.length) / nodes.length) * 100)
    }
    status.value = 'on'
  }

  async function start() {
    const id = ++run
    progress.value = 0
    status.value = 'working'
    try {
      translator ||= await createTranslator()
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

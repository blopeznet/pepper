import { describe, it, expect } from 'vitest'
import { textNodes } from '../src/composables/useTranslate'

describe('textNodes', () => {
  it('takes only text inside [data-tr], without repeats or symbol-only nodes', () => {
    const root = document.createElement('div')
    root.innerHTML = '<button>UI</button><div data-tr><p data-tr>Hello <a>world</a> (1)</p></div>'
    expect(textNodes(root).map((n) => n.nodeValue.trim())).toEqual(['Hello', 'world'])
  })
})

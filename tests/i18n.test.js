// i18n: translation parity, placeholders, switching, HTML escaping.
import { describe, it, expect } from 'vitest'
import { messages, t, tHtml, setLocale, locale } from '../src/i18n'

// flatten { a: { b: 'x' } } -> ['a.b']
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]))

describe('i18n', () => {
  it('en and es define exactly the same keys', () => {
    expect(keys(messages.es).sort()).toEqual(keys(messages.en).sort())
  })

  it('placeholders match between languages', () => {
    const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join()
    for (const k of keys(messages.en)) {
      const get = (m) => k.split('.').reduce((n, part) => n[part], m)
      expect(ph(get(messages.es)), k).toBe(ph(get(messages.en)))
    }
  })

  it('switches language, interpolates, falls back to the key', () => {
    setLocale('en')
    expect(t('home.refresh')).toBe('Refresh')
    expect(t('common.showMore', { n: 3 })).toBe('Show more (3)')
    setLocale('es')
    expect(t('home.refresh')).toBe('Actualizar')
    expect(locale.value).toBe('es')
    expect(document.documentElement.lang).toBe('es')
    expect(t('HTTP 500')).toBe('HTTP 500') // raw errors pass through unchanged
  })

  it('escapes params in tHtml but keeps trusted markup', () => {
    setLocale('en')
    const html = tHtml('gallery.noResultsTag', { tag: '<img onerror=x>' })
    expect(html).toContain('<b>#')
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img')
  })
})

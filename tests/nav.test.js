import { describe, it, expect } from 'vitest'
import { record } from '../src/composables/useNavHistory'
import { cleanArticleHtml } from '../src/services/wiki'

const paths = (list) => list.map((e) => e.path)

describe('navigation history', () => {
  const base = [0, 1, 2].map((pos) => ({ pos, path: `/p${pos}` }))
  it('keeps forward entries after going back', () => {
    expect(paths(record(base, { pos: 1, path: '/p1' }, true))).toEqual(['/p0', '/p1', '/p2'])
  })
  it('drops forward entries on a new push', () => {
    expect(paths(record(base, { pos: 1, path: '/new' }, false))).toEqual(['/p0', '/new'])
  })
})

describe('internal wiki links', () => {
  it('keeps titles with a colon in the app, not namespaces', () => {
    const out = cleanArticleHtml('<a href="/wiki/Spider-Man:_Blue">a</a><a href="/wiki/Category:X">b</a>')
    expect(out.match(/data-internal/g)).toHaveLength(1)
  })
})

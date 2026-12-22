// Pure-logic tests for the service layer: wiki cleaning/parsing, RSS helpers, Tumblr mapping. No network.
import { describe, it, expect } from 'vitest'
import { splitTitle, cleanArticleHtml, upscaleThumb, parseArticle } from '../src/services/wiki'
import { firstImage, stripHtml, pageUrl } from '../src/services/rss'
import { titleFromUrl, blogIdentifier, postsToItems } from '../src/services/tumblr'

describe('wiki', () => {
  it('splits title and universe', () => {
    expect(splitTitle('Peter Parker (Earth-616)')).toEqual({ name: 'Peter Parker', universe: 'Earth-616' })
    expect(splitTitle('Spider-Man')).toEqual({ name: 'Spider-Man', universe: '' })
  })

  it('sanitizes, un-lazies images and routes internal links', () => {
    const out = cleanArticleHtml(
      '<script>alert(1)</script><img data-src="https://x/y.png" src="data:image/gif;base64,AAA">' +
        '<a href="/wiki/Iron_Man">Iron</a><a href="https://example.com">ext</a><span class="mw-editsection">edit</span>'
    )
    expect(out).not.toContain('<script')
    expect(out).not.toContain('mw-editsection')
    expect(out).toContain('src="https://x/y.png"')
    expect(out).toContain('href="/wiki/Iron_Man"')
    expect(out).toContain('data-internal="1"')
    expect(out).toContain('target="_blank"')
  })
})

describe('wiki images', () => {
  it('upscales small thumbs but never shrinks', () => {
    expect(upscaleThumb('https://a/revision/latest/scale-to-width-down/180?cb=1', 480)).toContain('scale-to-width-down/480?cb=1')
    expect(upscaleThumb('https://a/scale-to-width-down/900', 480)).toContain('scale-to-width-down/900')
    expect(upscaleThumb('https://a/plain.png', 480)).toBe('https://a/plain.png')
  })

  it('drops info icons, svg and empty captions', () => {
    const out = cleanArticleHtml(
      '<figure class="thumb"><a href="/wiki/File:x.jpg" class="info-icon"><svg><use/></svg></a>' +
        '<img src="https://a/scale-to-width-down/180"><figcaption> </figcaption></figure>'
    )
    expect(out).not.toContain('info-icon')
    expect(out).not.toContain('svg')
    expect(out).not.toContain('figcaption')
    expect(out).toContain('scale-to-width-down/480')
  })
})

describe('wiki footnotes', () => {
  it('removes footnote list and its heading', () => {
    const out = cleanArticleHtml('<h2><span id="References">References</span></h2><ol class="references"><li>x</li></ol><p>keep</p>')
    expect(out).not.toContain('References')
    expect(out).not.toContain('<ol')
    expect(out).toContain('keep')
  })
})

const SAMPLE = `
<div class="mw-parser-output">
  <p class="mw-empty-elt"></p>
  <aside class="portable-infobox">
    <h2 class="pi-title">Spider-Man</h2>
    <figure class="pi-image"><a href="https://s/orig.jpg"><img src="https://s/revision/latest/scale-to-width-down/300?cb=1"></a></figure>
    <div class="pi-data"><h3 class="pi-data-label">Name</h3><div class="pi-data-value"><a href="/wiki/Peter_Parker">Peter Parker</a><sup class="reference">[1]</sup></div></div>
    <section class="pi-group"><h2 class="pi-header">Physical[9]</h2>
      <div class="pi-data"><h3 class="pi-data-label">Gender</h3><div class="pi-data-value">Male</div></div>
    </section>
  </aside>
  <div class="md-quote"><div class="md-quote__text">With great power...</div></div>
  <p>Intro paragraph.</p>
  <h2>History</h2>
  <div class="marvel_database_section">
    <h3>Early Life</h3>
    <figure class="thumb"><a href="https://s/a.jpg"><img src="https://s/revision/latest/scale-to-width-down/180?cb=2"></a><figcaption>Young Peter</figcaption></figure>
    <p>Born in Queens.</p>
  </div>
  <h2>See Also</h2>
  <ul><li><a href="https://example.com/x">Some link</a></li></ul>
  <h2>References</h2>
</div>`

describe('parseArticle', () => {
  const a = parseArticle(SAMPLE)

  it('reads infobox: alias, cover, grouped facts without footnote marks', () => {
    expect(a.alias).toBe('Spider-Man')
    expect(a.covers).toHaveLength(1)
    expect(a.covers[0].full).toContain('scale-to-width-down/1400')
    expect(a.facts.map((g) => g.key || g.title)).toEqual(['basic', 'Physical'])
    expect(a.facts[0].items[0].text).toBe('Peter Parker')
    expect(a.facts[0].items[0].html).not.toContain('reference')
  })

  it('splits quote, lead and plain description', () => {
    expect(a.quote).toContain('With great power')
    expect(a.lead).toContain('Intro paragraph.')
    expect(a.lead).not.toContain('great power')
    expect(a.description).toBe('Intro paragraph.')
  })

  it('moves figures to the gallery tagged with their sub-section, text stays in the section', () => {
    expect(a.gallery).toHaveLength(1)
    expect(a.gallery[0]).toMatchObject({ caption: 'Young Peter', tag: 'Early Life' })
    expect(a.gallery[0].thumb).toContain('scale-to-width-down/480')
    expect(a.sections.map((s) => s.title)).toEqual(['History'])
    expect(a.sections[0].html).toContain('Born in Queens.')
    expect(a.sections[0].html).not.toContain('<figure')
  })

  it('extracts link cards and drops empty/reference sections', () => {
    expect(a.links).toEqual([{ label: 'Some link', href: 'https://example.com/x', internal: false, group: 'See Also' }])
    expect(a.sections.find((s) => /references/i.test(s.title))).toBeUndefined()
  })

  it('falls back to a single section for unknown page shapes', () => {
    const b = parseArticle('<div class="mw-parser-output"><ul><li>x</li></ul></div>')
    expect(b.sections).toHaveLength(1)
    expect(b.sections[0].key).toBe('article')
  })
})

describe('rss', () => {
  it('extracts first image and strips html', () => {
    expect(firstImage('<p><img src="a.jpg"></p>')).toBe('a.jpg')
    expect(firstImage('<p>none</p>')).toBe('')
    expect(stripHtml('<p>Hello <b>world</b></p>')).toBe('Hello world')
  })
})

describe('tumblr posts', () => {
  it('maps legacy photos, NPF image blocks and reblog trails, with blog credit', () => {
    const items = postsToItems([
      {
        id_string: '1', blog_name: 'alice', post_url: 'https://alice.tumblr.com/post/1/iron-man', summary: '',
        photos: [{ original_size: { url: 'o.jpg' }, alt_sizes: [{ width: 1280, url: 'big.jpg' }, { width: 400, url: 'mid.jpg' }] }]
      },
      { id: 2, blog: { name: 'bob' }, post_url: 'https://bob.tumblr.com/post/2', summary: 'Thor', content: [{ type: 'text' }, { type: 'image', media: [{ url: 'n1.jpg', width: 1000 }, { url: 'n2.jpg', width: 300 }] }] },
      // reblog: own content is just text, the image is in the trail
      { id: 3, blog_name: 'carol', post_url: 'https://carol.tumblr.com/post/3', summary: 'Doom', content: [{ type: 'text' }], trail: [{ content: [{ type: 'image', media: [{ url: 't1.jpg', width: 800 }] }] }] },
      // no images at all -> ignored
      { id: 4, blog_name: 'dave', post_url: 'https://dave.tumblr.com/post/4', content: [{ type: 'text' }], trail: [] }
    ])
    expect(items).toMatchObject([
      { id: '1-0', url: 'o.jpg', thumb: 'mid.jpg', blog: 'alice', title: 'Iron man' },
      { id: '2-0', url: 'n1.jpg', thumb: 'n2.jpg', blog: 'bob', title: 'Thor' },
      { id: '3-0', url: 't1.jpg', thumb: 't1.jpg', blog: 'carol', title: 'Doom' }
    ])
    expect(items).toHaveLength(3)
  })
})

describe('tumblr', () => {
  it('normalizes blog names, urls and custom domains', () => {
    expect(blogIdentifier('miblog')).toBe('miblog.tumblr.com')
    expect(blogIdentifier('miblog.tumblr.com')).toBe('miblog.tumblr.com')
    expect(blogIdentifier(' https://MiBlog.tumblr.com/post/1 ')).toBe('miblog.tumblr.com')
    expect(blogIdentifier('www.mi-dominio.com')).toBe('www.mi-dominio.com')
    expect(blogIdentifier('')).toBe('')
  })

  it('builds title from post url', () => {
    expect(titleFromUrl('https://b.tumblr.com/post/1/iron-man-returns')).toBe('Iron man returns')
    expect(titleFromUrl('')).toBe('')
  })
})

describe('parseArticle card lists', () => {
  it('tags lists and nested lists, not table ones', () => {
    const html =
      '<h2>Powers</h2><ul><li><a href="/a">A</a></li><li>B<ul><li>C</li></ul></li></ul><table><tbody><tr><td><ul><li>D</li></ul></td></tr></tbody></table>'
    const out = parseArticle(html).sections[0].html
    expect(out.match(/class="card-list/g)).toHaveLength(2)
    expect(out.match(/class="card-link"/g)).toHaveLength(1)
  })
})

describe('pageUrl', () => {
  it('adds paged only from page 2', () => {
    expect(pageUrl('https://x.com/feed/', 1)).toBe('https://x.com/feed/')
    expect(pageUrl('https://x.com/feed/', 2)).toBe('https://x.com/feed/?paged=2')
    expect(pageUrl('https://x.com/?feed=rss', 3)).toBe('https://x.com/?feed=rss&paged=3')
  })
})

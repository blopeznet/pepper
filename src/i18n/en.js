// English UI strings. Keep keys in sync with es.js (the i18n test checks it).
// Wiki / news / Tumblr content itself is not translated: it comes from external sources in English.
export default {
  common: {
    retry: 'Retry',
    loading: 'Loading',
    home: 'Home',
    showMore: 'Show more ({n})',
    close: 'Close',
    prev: 'Previous',
    next: 'Next',
    notFound: 'Page not found.',
    toTop: 'Back to top',
    skipHint: 'Shortcut: press / to search'
  },
  app: {
    description: 'P.E.P.P.E.R: Marvel news, character wiki and photo gallery.',
    mainNav: 'Main',
    brandHome: 'P.E.P.P.E.R home',
    news: 'Marvel RSS',
    wiki: 'Wiki',
    chat: 'Pepper',
    gallery: 'Tumblr',
    offline: 'You are offline. Data may not update.',
    notice: 'Personal, non-profit project to try out technologies. Unofficial.',
    footer:
      'Personal, non-profit project built to try out technologies. Unofficial, not affiliated with Marvel, Disney, Tumblr or ComicBook.com. Content: Marvel Database (Fandom, CC-BY-SA), RSS and Tumblr; trademarks and images belong to their owners.'
  },
  theme: {
    auto: 'Theme: automatic',
    light: 'Theme: light',
    dark: 'Theme: dark',
    ironman: 'Theme: Iron Man',
    hint: '{label}. Press to change',
    autoShort: 'Auto',
    lightShort: 'Light',
    darkShort: 'Dark',
    ironmanShort: 'Iron Man'
  },
  lang: { label: 'Language: {name}. Press to change', en: 'English', es: 'Spanish' },
  search: {
    placeholder: 'Search a character…',
    listening: 'Listening… say a name',
    label: 'Search the wiki',
    recent: 'Recent',
    clear: 'Clear',
    micStart: 'Search by voice',
    micStop: 'Stop microphone',
    voiceLang: 'Voice language: {lang}. Press to change'
  },
  voice: {
    err: {
      notAllowed: 'Microphone permission denied.',
      serviceNotAllowed: 'This browser does not allow speech recognition here.',
      noSpeech: 'Nothing heard. Try again.',
      audioCapture: 'No microphone found.',
      network: 'No network for speech recognition.',
      other: 'Voice error.'
    }
  },
  trail: { label: 'Breadcrumbs', back: 'Back', forward: 'Forward', newsItem: 'Story' },
  translate: { start: 'Translate', original: 'Show original', preparing: 'Preparing translator… {n}%', working: 'Translating… {n}%', error: 'Could not translate. Try again later.' },
  chat: {
    hello: 'Hi, I am P.E.P.P.E.R, your Marvel AI assistant. Ask me about a character or ask for the news.',
    greet: 'Hello! Which character do you want to know about?',
    howAreYou: 'All my systems are running. How can I help?',
    who: 'I am P.E.P.P.E.R, an AI assistant. I look up characters in the wiki, bring the news and take you to the gallery.',
    help: 'Try: "who is Thor", "news", "gallery" or "tell me a joke".',
    thanks: 'You are welcome. I am here.',
    bye: 'See you soon! Take care.',
    joke: 'Why is Hulk a good gardener? He has a green thumb.',
    unknown: 'I do not understand that yet. Type "help" to see what I can do.',
    found: 'Here is what I have on "{q}":',
    notFound: 'I found nothing on "{q}".',
    news: 'Latest news:',
    gallery: 'The photos are in the gallery:',
    fail: 'I cannot do that right now. Try again later.',
    typing: 'Pepper is typing',
    placeholder: 'Message Pepper…',
    send: 'Send',
    suggest: { who: 'Who are you?', spider: 'Who is Spider-Man', news: 'News', help: 'Help' }
  },
  home: {
    titleA: 'The whole Marvel universe,',
    titleB: 'in one place.',
    lead: 'Search by text or voice, read the latest news and explore each character’s gallery.',
    tryLabel: 'Suggestions',
    news: 'Marvel news (RSS)',
    refresh: 'Refresh',
    newsError: 'Could not load the news'
  },
  news: { notFound: 'Article not found', source: 'Read at the source ↗', error: 'Error' },
  wiki: {
    notFound: 'Article not found',
    listen: '🔊 Listen',
    stop: '■ Stop',
    share: 'Share',
    copied: '✓ Link copied',
    fandom: 'Fandom ↗',
    coverAria: 'View cover full size',
    sectionsNav: 'Sections',
    summary: 'Summary',
    summaryBadge: 'SUMMARY',
    facts: 'Profile',
    basic: 'Basic data',
    article: 'Article',
    details: 'History and details',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    minutes: '~{n} min',
    gallery: 'Gallery',
    galleryCount: '{n} images',
    links: 'Links',
    contentNote: 'Article text comes from Marvel Database (English).'
  },
  gallery: {
    title: 'Tumblr gallery',
    disabledTitle: 'Tumblr gallery disabled',
    disabledText: 'Set <code>VITE_TUMBLR_API_KEY</code> in <code>.env.local</code> and restart the server. See the README.',
    disabledAlt: 'Meanwhile, each wiki character has its own gallery in the detail page.',
    tagPlaceholder: 'Tumblr tag (e.g. marvel)',
    tagLabel: 'Tumblr tag',
    search: 'Search',
    error: 'Could not load photos',
    enterTag: 'Type a tag',
    enterTagText: 'Without a tag your blog’s photos are shown (<code>VITE_TUMBLR_BLOG</code>), which is not set.',
    noResults: 'No results',
    noResultsTag: 'No photos with <b>#{tag}</b> in this page of results.',
    noResultsMore: 'There are more results, but they were other post types (text, video…).',
    noResultsHint: 'Check the tag: Tumblr uses the exact text (e.g. <code>spider man</code> and <code>spider-man</code> differ).',
    noResultsBlog: 'This blog has no public photo posts.',
    searchMore: 'Search more',
    loadMore: 'Load more from Tumblr',
    loadingMore: 'Loading…',
    latest: 'Latest'
  },
  lightbox: {
    aria: 'Image viewer',
    original: 'Original ↗',
    originalTitle: 'Open original',
    zoom: 'Zoom',
    fit: 'Fit',
    image: 'Image {n}'
  },
  err: {
    feed: 'Try again later.',
    wikiNotFound: 'Article not found',
    tumblr: {
      401: 'Invalid Tumblr API key (use the OAuth Consumer Key, not the secret).',
      403: 'That blog is not public or does not allow API access.',
      404: 'Blog not found. Check VITE_TUMBLR_BLOG (blog name, without https://).',
      429: 'Tumblr rate limit reached. Try again in a while.'
    }
  }
}

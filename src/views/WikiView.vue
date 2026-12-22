<script setup>
// Character detail page. Fetches the Fandom article (services/wiki.js getArticle) and lays it out:
// hero, quote bubble, summary box, profile panel, accordion sections, image gallery, link cards.
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getArticle } from '../services/wiki'
import { useAsync } from '../composables/useAsync'
import { useSpeak } from '../composables/useVoice'
import { useI18n } from '../i18n'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import StateMessage from '../components/StateMessage.vue'
import FactsPanel from '../components/FactsPanel.vue'
import GalleryGrid from '../components/GalleryGrid.vue'
import Lightbox from '../components/Lightbox.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const title = computed(() => decodeURIComponent(String(route.params.title || '')).replace(/_/g, ' '))
const { data: article, loading, error, run } = useAsync(getArticle)
const tts = useSpeak()

const coverIndex = ref(-1)
const active = ref('summary')
const wide = ref(typeof matchMedia !== 'undefined' && matchMedia('(min-width: 1000px)').matches)
const openSec = ref(new Set())
const shared = ref(false)

// section titles: wiki headings are English text; generated sections carry an i18n `key`
const secTitle = (s) => (s.key ? t(`wiki.${s.key}`) : s.title)

// anchors ids are language-neutral (summary / facts / gallery / links)
const nav = computed(() => {
  const a = article.value
  if (!a) return []
  return [
    { id: 'summary', label: t('wiki.summary') },
    ...(a.facts.length ? [{ id: 'facts', label: t('wiki.facts') }] : []),
    ...a.sections.map((s) => ({ id: `sec-${s.id}`, label: secTitle(s) })),
    ...(a.gallery.length ? [{ id: 'gallery', label: `${t('wiki.gallery')} (${a.gallery.length})` }] : []),
    ...(a.links.length ? [{ id: 'links', label: t('wiki.links') }] : [])
  ]
})
const highlights = computed(() =>
  (article.value?.facts[0]?.items || []).filter((i) => i.text.length <= 48).slice(0, 4)
)
const allOpen = computed(() => article.value && openSec.value.size === article.value.sections.length)

let spy
function observe() {
  spy?.disconnect()
  spy = new IntersectionObserver(
    (entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (hit) active.value = hit.target.id
    },
    { rootMargin: '-150px 0px -65% 0px' }
  )
  nav.value.forEach((n) => {
    const el = document.getElementById(n.id)
    if (el) spy.observe(el)
  })
}

onMounted(async () => {
  await run(title.value)
  await nextTick()
  if (article.value) {
    document.title = `${article.value.name} · P.E.P.P.E.R`
    observe()
  }
})
onBeforeUnmount(() => {
  spy?.disconnect()
  document.title = 'P.E.P.P.E.R'
})

function setOpen(id, v) {
  const s = new Set(openSec.value)
  v ? s.add(id) : s.delete(id)
  openSec.value = s
}
const toggleAll = () => {
  openSec.value = allOpen.value ? new Set() : new Set(article.value.sections.map((s) => s.id))
}

async function jump(id) {
  const sec = article.value.sections.find((s) => `sec-${s.id}` === id)
  if (sec) setOpen(sec.id, true)
  active.value = id
  await nextTick()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// internal wiki links are plain <a>: route them without a full reload
function onClick(e) {
  const a = e.target.closest('a[data-internal]')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  router.push(a.getAttribute('data-to'))
}

async function share() {
  const data = { title: article.value.title, text: article.value.description.slice(0, 120), url: location.href }
  try {
    if (navigator.share) await navigator.share(data)
    else {
      await navigator.clipboard.writeText(location.href)
      shared.value = true
      setTimeout(() => (shared.value = false), 2000)
    }
  } catch {}
}

const listen = () => tts.toggle(article.value.description.slice(0, 1800), 'en-US')
</script>

<template>
  <LoadingSpinner v-if="loading" />
  <StateMessage
    v-else-if="error"
    :title="t('wiki.notFound')"
    :text="`${title}: ${t(error)}`"
    retry
    @retry="run(title)"
  />

  <article v-else-if="article" class="detail" @click="onClick">
    <!-- HERO -->
    <header id="summary" class="hero-d">
      <button
        v-if="article.covers.length"
        class="hero-d__cover"
        type="button"
        :aria-label="t('wiki.coverAria')"
        @click="coverIndex = 0"
      >
        <img :src="article.covers[0].thumb" :alt="article.name" />
      </button>
      <div class="hero-d__txt">
        <p class="hero-d__kicker">{{ article.universe || 'Marvel Database' }}</p>
        <h1 class="comic-title">{{ article.name }}</h1>
        <p v-if="article.alias && article.alias !== article.name" class="hero-d__alias">{{ article.alias }}</p>
        <ul v-if="highlights.length" class="hero-d__chips" data-tr>
          <li v-for="h in highlights" :key="h.label">
            <small>{{ h.label }}</small>
            <b>{{ h.text }}</b>
          </li>
        </ul>
        <div class="hero-d__actions">
          <button v-if="tts.supported && article.description" class="btn" type="button" @click="listen">
            {{ tts.speaking.value ? t('wiki.stop') : t('wiki.listen') }}
          </button>
          <button class="btn btn--ghost" type="button" @click="share">{{ shared ? t('wiki.copied') : t('wiki.share') }}</button>
          <a class="btn btn--ghost" :href="article.url" target="_blank" rel="noopener noreferrer">{{ t('wiki.fandom') }}</a>
        </div>
      </div>
    </header>

    <!-- SECTION NAV -->
    <nav class="secnav" :aria-label="t('wiki.sectionsNav')">
      <a
        v-for="n in nav"
        :key="n.id"
        :href="`#${n.id}`"
        :class="{ 'is-active': active === n.id }"
        @click.prevent="jump(n.id)"
      >
        {{ n.label }}
      </a>
    </nav>

    <div class="detail__grid">
      <aside v-if="article.facts.length" id="facts" class="detail__side">
        <h2 class="comic-sub side-title">{{ t('wiki.facts') }}</h2>
        <FactsPanel data-tr :groups="article.facts" :open-first="true" />
      </aside>

      <div class="detail__main">
        <p class="note">{{ t('wiki.contentNote') }}</p>
        <blockquote v-if="article.quote" class="bubble" data-tr v-html="article.quote" />
        <div v-if="article.lead" class="lead-box comic-text" data-tr :data-label="t('wiki.summaryBadge')" v-html="article.lead" />

        <div v-if="article.sections.length" class="sec-head">
          <h2 class="comic-sub">{{ t('wiki.details') }}</h2>
          <button class="btn btn--ghost btn--sm" type="button" @click="toggleAll">
            {{ allOpen ? t('wiki.collapseAll') : t('wiki.expandAll') }}
          </button>
        </div>
        <details
          v-for="s in article.sections"
          :id="`sec-${s.id}`"
          :key="s.id"
          class="sec"
          :open="openSec.has(s.id)"
          @toggle="setOpen(s.id, $event.target.open)"
        >
          <summary>
            <span class="comic-sub" :data-tr="s.key ? null : ''">{{ secTitle(s) }}</span>
            <small>{{ t('wiki.minutes', { n: s.minutes }) }}</small>
          </summary>
          <div class="prose wiki" data-tr v-html="s.html" />
        </details>

        <section v-if="article.gallery.length" id="gallery" class="block">
          <h2 class="comic-sub">{{ t('wiki.gallery') }} <small>{{ t('wiki.galleryCount', { n: article.gallery.length }) }}</small></h2>
          <GalleryGrid :items="article.gallery" :title="article.name" />
        </section>

        <section v-if="article.links.length" id="links" class="block">
          <h2 class="comic-sub">{{ t('wiki.links') }}</h2>
          <ul class="links" data-tr>
            <li v-for="l in article.links" :key="l.href + l.label">
              <RouterLink v-if="l.internal" :to="l.href">{{ l.label }}</RouterLink>
              <a v-else :href="l.href" target="_blank" rel="noopener noreferrer">
                <span>{{ l.label }}</span>
                <small>{{ l.group }} ↗</small>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>

    <Lightbox v-model="coverIndex" :items="article.covers" />
  </article>
</template>

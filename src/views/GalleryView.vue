<script setup>
// Tumblr gallery: global tag search (like tumblr.com/tagged/<tag>), or the optional configured blog when the tag is empty.
// Same grid + lightbox as the wiki detail gallery. Needs VITE_TUMBLR_API_KEY.
import { computed, onMounted, ref } from 'vue'
import { loadPhotos } from '../services/tumblr'
import { config, tumblrEnabled } from '../services/config'
import { useAsync } from '../composables/useAsync'
import { useI18n } from '../i18n'
import GalleryGrid from '../components/GalleryGrid.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import StateMessage from '../components/StateMessage.vue'

const { t, tHtml } = useI18n()
const enabled = tumblrEnabled()
const tag = ref('marvel')
const searched = ref('') // tag actually searched (the input may have been edited since)
const photos = ref([])
const next = ref(null) // `before` cursor for the next page, null = no more
const more = ref(false)
const moreError = ref('')
const { loading, error, run } = useAsync(loadPhotos)

// same shape the wiki gallery uses, so one grid + lightbox serves both
const items = computed(() =>
  photos.value.map((p) => ({
    id: p.id,
    thumb: p.thumb,
    full: p.url,
    original: p.link,
    caption: p.title,
    tag: p.blog ? `@${p.blog}` : searched.value ? `#${searched.value}` : t('gallery.latest')
  }))
)

async function search() {
  searched.value = tag.value.trim().replace(/^#/, '')
  photos.value = []
  next.value = null
  moreError.value = ''
  const res = await run(searched.value)
  if (res) {
    photos.value = res.photos
    next.value = res.next
    // a page can be all text/video posts: keep digging a few pages before saying "no results"
    for (let i = 0; i < 3 && !photos.value.length && next.value; i++) await loadMore()
  }
}

// /v2/tagged returns 20 posts per call
async function loadMore() {
  more.value = true
  moreError.value = ''
  try {
    const res = await loadPhotos(searched.value, { before: next.value })
    const seen = new Set(photos.value.map((p) => p.id))
    photos.value = [...photos.value, ...res.photos.filter((p) => !seen.has(p.id))]
    next.value = res.next
  } catch (e) {
    moreError.value = t(e.message)
  } finally {
    more.value = false
  }
}

const noTagWithoutBlog = computed(() => !searched.value && !config.tumblrBlog)
onMounted(() => enabled && search())
</script>

<template>
  <div class="section-head">
    <h1 class="comic-title comic-title--sm">{{ t('gallery.title') }}</h1>
    <form v-if="enabled" class="inline-form" @submit.prevent="search">
      <input v-model="tag" type="text" :placeholder="t('gallery.tagPlaceholder')" :aria-label="t('gallery.tagLabel')" />
      <button class="btn" type="submit">{{ t('gallery.search') }}</button>
    </form>
  </div>

  <StateMessage v-if="!enabled" :title="t('gallery.disabledTitle')">
    <p v-html="t('gallery.disabledText')" />
    <p>{{ t('gallery.disabledAlt') }}</p>
  </StateMessage>
  <LoadingSpinner v-else-if="loading" />
  <StateMessage v-else-if="error" :title="t('gallery.error')" :text="t(error)" retry @retry="search" />
  <StateMessage v-else-if="noTagWithoutBlog" :title="t('gallery.enterTag')">
    <p v-html="t('gallery.enterTagText')" />
  </StateMessage>
  <StateMessage v-else-if="!items.length" :title="t('gallery.noResults')">
    <p v-if="searched">
      <span v-html="tHtml('gallery.noResultsTag', { tag: searched })" />
      {{ ' ' }}
      <span v-if="next">{{ t('gallery.noResultsMore') }}</span>
      <span v-else v-html="t('gallery.noResultsHint')" />
    </p>
    <p v-else>{{ t('gallery.noResultsBlog') }}</p>
    <button v-if="next" class="btn" type="button" :disabled="more" @click="loadMore">{{ t('gallery.searchMore') }}</button>
  </StateMessage>
  <template v-else>
    <GalleryGrid :items="items" :initial="24" title="Tumblr" />
    <div v-if="next" class="gal__more">
      <button class="btn" type="button" :disabled="more" @click="loadMore">
        {{ more ? t('gallery.loadingMore') : t('gallery.loadMore') }}
      </button>
      <p v-if="moreError" class="search__err-inline">{{ moreError }}</p>
    </div>
  </template>
</template>

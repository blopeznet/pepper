<script setup>
// News detail: reads the item (by index) from the feed cached by HomeView; sanitized HTML + link to the source.
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import DOMPurify from 'dompurify'
import { useNews } from '../composables/useNews'
import { useI18n } from '../i18n'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import StateMessage from '../components/StateMessage.vue'

const { t } = useI18n()
const route = useRoute()
const { feed, loading, error, load, loadMore, hasMore, moreError, loadingMore } = useNews()
// after a reload only page 1 is cached: fetch pages until the linked item is there
onMounted(async () => {
  await load()
  const index = Number(route.params.id)
  while (feed.value && index >= feed.value.items.length && index < 200 && hasMore.value && !moreError.value) await loadMore()
})

const item = computed(() => feed.value?.items[Number(route.params.id)])
const html = computed(() =>
  item.value
    ? DOMPurify.sanitize(item.value.html, { FORBID_TAGS: ['style', 'iframe', 'form'], FORBID_ATTR: ['style'] })
    : ''
)
</script>

<template>
  <LoadingSpinner v-if="(loading && !feed) || loadingMore" />
  <StateMessage v-else-if="error && !feed" :title="t('news.error')" :text="t(error)" retry @retry="load(true)" />
  <StateMessage v-else-if="feed && !item" :title="t('news.notFound')" />
  <article v-else-if="item" class="article">
    <img v-if="item.image" class="article__cover" :src="item.image" :alt="item.title" />
    <h1 data-tr>{{ item.title }}</h1>
    <p class="article__meta">{{ item.author }}</p>
    <div class="prose" data-tr v-html="html" />
    <a class="btn" :href="item.link" target="_blank" rel="noopener noreferrer">{{ t('news.source') }}</a>
  </article>
</template>

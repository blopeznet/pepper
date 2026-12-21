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
const { feed, loading, error, load } = useNews()
onMounted(() => load())

const item = computed(() => feed.value?.items[Number(route.params.id)])
const html = computed(() =>
  item.value
    ? DOMPurify.sanitize(item.value.html, { FORBID_TAGS: ['style', 'iframe', 'form'], FORBID_ATTR: ['style'] })
    : ''
)
</script>

<template>
  <RouterLink to="/" class="back">{{ t('common.backNews') }}</RouterLink>
  <LoadingSpinner v-if="loading && !feed" />
  <StateMessage v-else-if="error && !feed" :title="t('news.error')" :text="t(error)" retry @retry="load(true)" />
  <StateMessage v-else-if="feed && !item" :title="t('news.notFound')" />
  <article v-else-if="item" class="article">
    <img v-if="item.image" class="article__cover" :src="item.image" :alt="item.title" />
    <h1>{{ item.title }}</h1>
    <p class="article__meta">{{ item.author }}</p>
    <div class="prose" v-html="html" />
    <a class="btn" :href="item.link" target="_blank" rel="noopener noreferrer">{{ t('news.source') }}</a>
  </article>
</template>

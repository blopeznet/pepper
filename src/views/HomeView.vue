<script setup>
// News page: hero with search hint + quick character chips, then the latest news from the RSS feed.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNews } from '../composables/useNews'
import { useI18n } from '../i18n'
import NewsCard from '../components/NewsCard.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import StateMessage from '../components/StateMessage.vue'

const TRY = ['Spider-Man', 'Iron Man', 'Wolverine', 'Captain America', 'Thor', 'Black Widow', 'Hulk', 'Doctor Strange']
const { t } = useI18n()
const { feed, loading, error, load, loadingMore, moreError, hasMore, loadMore } = useNews()

// infinite scroll: fetch the next page when the end of the grid gets close
const sentinel = ref(null)
let observer
const watchEnd = () => {
  observer?.disconnect()
  if (!sentinel.value || moreError.value) return
  observer = new IntersectionObserver(([e]) => e.isIntersecting && loadMore(), { rootMargin: '600px' })
  observer.observe(sentinel.value)
}
// re-observe after each page: an observer doesn't fire again while the sentinel stays visible
watch([sentinel, () => feed.value?.items.length], watchEnd, { flush: 'post' })
onBeforeUnmount(() => observer?.disconnect())
onMounted(() => load())
</script>

<template>
  <section class="hero">
    <h1>{{ t('home.titleA') }}<br />{{ t('home.titleB') }}</h1>
    <p>{{ t('home.lead') }}</p>
    <ul class="try" :aria-label="t('home.tryLabel')">
      <li v-for="n in TRY" :key="n">
        <RouterLink :to="`/wiki/${n.replace(/ /g, '_')}`">{{ n }}</RouterLink>
      </li>
    </ul>
  </section>

  <section id="news" aria-labelledby="news-h">
    <div class="section-head">
      <h2 id="news-h">
        {{ t('home.news') }} <span v-if="feed?.title" class="chip">{{ feed.title }}</span>
      </h2>
      <button class="btn btn--ghost" type="button" :disabled="loading" @click="load(true)">{{ t('home.refresh') }}</button>
    </div>

    <LoadingSpinner v-if="loading && !feed" />
    <StateMessage v-else-if="error && !feed" :title="t('home.newsError')" :text="t(error)" retry @retry="load(true)" />
    <div v-else-if="feed" class="grid">
      <NewsCard v-for="(item, i) in feed.items" :key="item.id" :item="item" :index="i" />
    </div>

    <template v-if="feed && hasMore">
      <div ref="sentinel" aria-hidden="true" />
      <LoadingSpinner v-if="loadingMore" />
      <StateMessage v-else-if="moreError" :title="t('home.newsError')" :text="t(moreError)" retry @retry="loadMore" />
    </template>
  </section>
</template>

<script setup>
// News card in the home grid; links to /news/:index.
import { useI18n } from '../i18n'

defineProps({ item: Object, index: Number })
const { locale } = useI18n()

// rss2json dates are "YYYY-MM-DD HH:mm:ss" in UTC
const fmt = (d) => {
  const date = new Date(String(d).replace(' ', 'T') + 'Z')
  return isNaN(date) ? '' : date.toLocaleDateString(locale.value, { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<template>
  <RouterLink :to="`/news/${index}`" class="card">
    <div class="card__media">
      <img v-if="item.image" :src="item.image" :alt="item.title" loading="lazy" />
      <div v-else class="card__ph">P</div>
    </div>
    <div class="card__body">
      <time v-if="item.date" class="card__meta">{{ fmt(item.date) }}</time>
      <h3 class="card__title" data-tr>{{ item.title }}</h3>
      <p class="card__text" data-tr>{{ item.summary }}</p>
    </div>
  </RouterLink>
</template>

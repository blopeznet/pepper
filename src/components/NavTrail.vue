<script setup>
// Back / forward buttons plus breadcrumbs of the visited pages.
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useNavHistory } from '../composables/useNavHistory'
import { useI18n } from '../i18n'

const MAX = 4
const { t } = useI18n()
const router = useRouter()
const { trail, position, canBack, canForward } = useNavHistory()

const label = (e) => {
  if (e.name === 'wiki') return e.title.replace(/_/g, ' ')
  if (e.name === 'gallery') return t('app.gallery')
  if (e.name === 'news') return t('trail.newsItem')
  if (e.name === 'home') return t('app.chat')
  if (e.name === 'newsList') return t('app.news')
  return t('common.notFound')
}
const crumbs = computed(() => trail.value.slice(-MAX))
const go = (e) => router.go(e.pos - position.value)

// keep the current page visible when the trail overflows
const list = ref(null)
watch(crumbs, () => nextTick(() => list.value && (list.value.scrollLeft = list.value.scrollWidth)), { immediate: true })
</script>

<template>
  <nav class="trail" :aria-label="t('trail.label')">
    <button type="button" class="trail__btn" :disabled="!canBack" :aria-label="t('trail.back')" @click="router.back()">‹</button>
    <button type="button" class="trail__btn" :disabled="!canForward" :aria-label="t('trail.forward')" @click="router.forward()">›</button>
    <ol ref="list" class="trail__list">
      <li v-if="trail.length > MAX" aria-hidden="true">…</li>
      <li v-for="e in crumbs" :key="e.pos">
        <span v-if="e.pos === position" aria-current="page">{{ label(e) }}</span>
        <button v-else type="button" @click="go(e)">{{ label(e) }}</button>
      </li>
    </ol>
  </nav>
</template>

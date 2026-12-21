<script setup>
// Floating button, appears after scrolling down.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from '../i18n'

const { t } = useI18n()
const show = ref(false)
const onScroll = () => (show.value = window.scrollY > 700)
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
const top = () => window.scrollTo({ top: 0, behavior: 'smooth' })
</script>

<template>
  <Transition name="fade">
    <button v-if="show" class="totop" type="button" :aria-label="t('common.toTop')" @click="top">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 6 8 8-1.4 1.4L12 8.8l-6.6 6.6L4 14l8-8z" /></svg>
    </button>
  </Transition>
</template>

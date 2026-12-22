<script setup>
// "Translate" toggle, mounted once in App.vue (same spot in every view). Only shown with the UI in Spanish and in browsers with a built-in translator.
import { computed } from 'vue'
import { translatorSupported, useTranslate } from '../composables/useTranslate'
import { useI18n } from '../i18n'

const props = defineProps({ scope: { type: String, required: true } })
const { t, locale } = useI18n()
const { status, progress, start, stop } = useTranslate(props.scope)
const supported = translatorSupported()
const busy = computed(() => status.value === 'preparing' || status.value === 'working')
const label = computed(() => {
  if (status.value === 'preparing') return t('translate.preparing', { n: progress.value })
  if (status.value === 'working') return t('translate.working', { n: progress.value })
  return t(status.value === 'on' ? 'translate.original' : 'translate.start')
})
const toggle = () => (status.value === 'off' || status.value === 'error' ? start() : stop())
</script>

<template>
  <div v-if="supported && locale === 'es'" class="translate">
    <button class="btn" type="button" :aria-busy="busy" @click="toggle">
      🌐 {{ label }}
    </button>
    <span v-if="status === 'error'" class="search__err-inline" role="alert">{{ t('translate.error') }}</span>
  </div>
</template>

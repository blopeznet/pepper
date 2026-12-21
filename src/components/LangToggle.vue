<script setup>
// Switches the UI language between English and Spanish (persisted in localStorage).
import { useI18n } from '../i18n'

const { t, locale, setLocale } = useI18n()
const other = () => (locale.value === 'es' ? 'en' : 'es')
</script>

<template>
  <button
    class="icon-btn lang-btn"
    type="button"
    :aria-label="t('lang.label', { name: t(`lang.${locale}`) })"
    :title="t('lang.label', { name: t(`lang.${locale}`) })"
    @click="setLocale(other())"
  >
    <b>{{ locale.toUpperCase() }}</b>
  </button>
</template>

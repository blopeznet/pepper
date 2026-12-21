<script setup>
// Three bouncing dots; announces itself as a status region.
import { useI18n } from '../i18n'

const { t } = useI18n()
</script>

<template>
  <div class="spinner" role="status" :aria-label="t('common.loading')"><span /><span /><span /></div>
</template>

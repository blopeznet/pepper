<script setup>
// 404 for unknown routes.
import { useI18n } from '../i18n'
import StateMessage from '../components/StateMessage.vue'

const { t } = useI18n()
</script>

<template>
  <StateMessage title="404" :text="t('common.notFound')">
    <RouterLink to="/" class="btn">{{ t('common.home') }}</RouterLink>
  </StateMessage>
</template>

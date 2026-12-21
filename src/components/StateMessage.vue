<script setup>
// Centered title/text block for empty, error and info states. Slot = extra content, `retry` adds a retry button.
import { useI18n } from '../i18n'

defineProps({ title: String, text: String, retry: Boolean })
defineEmits(['retry'])
const { t } = useI18n()
</script>

<template>
  <div class="state">
    <h2>{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
    <slot />
    <button v-if="retry" class="btn" type="button" @click="$emit('retry')">{{ t('common.retry') }}</button>
  </div>
</template>

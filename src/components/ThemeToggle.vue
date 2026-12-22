<script setup>
// Header button: cycles theme auto -> light -> dark -> Iron Man (state lives in composables/useTheme.js).
import { computed } from 'vue'
import { useTheme } from '../composables/useTheme'
import { useI18n } from '../i18n'

const { t } = useI18n()
const { mode, cycle } = useTheme()
const label = computed(() => t(`theme.${mode.value}`))
const short = computed(() => t(`theme.${mode.value}Short`))
</script>

<template>
  <button class="icon-btn" type="button" :aria-label="t('theme.hint', { label })" :title="label" @click="cycle">
    <svg v-if="mode === 'light'" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2V1zm0 19h2v3h-2v-3zM1 11h3v2H1v-2zm19 0h3v2h-3v-2zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4-2.1-2.1zm12.1 12.1 1.4-1.4 2.1 2.1-1.4 1.4-2.1-2.1zM17.7 6.3l2.1-2.1 1.4 1.4-2.1 2.1-1.4-1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1-1.4-1.4z" />
    </svg>
    <svg v-else-if="mode === 'dark'" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 14.5A9 9 0 0 1 9.5 3 9 9 0 1 0 21 14.5z" />
    </svg>
    <!-- arc reactor -->
    <svg v-else-if="mode === 'ironman'" viewBox="0 0 24 24" aria-hidden="true">
      <path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM7 9h10l-5 8.5z" />
    </svg>
    <svg v-else viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2v14a7 7 0 0 1 0-14z" />
    </svg>
    <span class="icon-btn__txt">{{ short }}</span>
  </button>
</template>

<script setup>
// Landing page: chat with P.E.P.P.E.R (rule-based, see services/chat.js).
import { nextTick, onMounted, ref, watch } from 'vue'
import { useChat } from '../composables/useChat'
import { useI18n } from '../i18n'

const { t } = useI18n()
const { messages, typing, send } = useChat()
const draft = ref('')
const end = ref(null)
const SUGGESTIONS = ['who', 'spider', 'news', 'help']

function submit(text = draft.value) {
  if (typing.value) return
  draft.value = ''
  send(text)
}

const toEnd = () => nextTick(() => end.value?.scrollIntoView?.({ block: 'end' }))
watch([() => messages.value.length, typing], toEnd)
onMounted(() => messages.value.length > 1 && toEnd())
</script>

<template>
  <section class="chat">
    <h1 class="comic-title comic-title--sm">P.E.P.P.E.R</h1>
    <p class="note">{{ t('app.notice') }}</p>
    <ol class="chat__log" role="log" aria-live="polite">
      <li v-for="m in messages" :key="m.id" class="chat__msg" :class="`chat__msg--${m.from}`">
        <p>{{ m.key ? t(m.key, m.params) : m.text }}</p>
        <ul v-if="m.links" class="chat__links">
          <li v-for="l in m.links" :key="l.to">
            <RouterLink :to="l.to">
              <img v-if="l.thumb" :src="l.thumb" alt="" />
              <span>{{ l.labelKey ? t(l.labelKey) : l.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </li>
      <li v-if="typing" class="chat__msg chat__msg--bot" :aria-label="t('chat.typing')">
        <p class="chat__dots"><span /><span /><span /></p>
      </li>
    </ol>
    <div ref="end" class="chat__end" />

    <div class="chat__bar">
      <div class="chat__chips">
        <button v-for="s in SUGGESTIONS" :key="s" type="button" @click="submit(t(`chat.suggest.${s}`))">
          {{ t(`chat.suggest.${s}`) }}
        </button>
      </div>
      <form class="inline-form" @submit.prevent="submit()">
        <input v-model="draft" type="text" :placeholder="t('chat.placeholder')" :aria-label="t('chat.placeholder')" autocomplete="off" />
        <button class="btn" type="submit" :disabled="!draft.trim() || typing">{{ t('chat.send') }}</button>
      </form>
    </div>
  </section>
</template>

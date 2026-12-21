<script setup>
// Header search: debounced wiki suggestions with thumbnails, recent searches, voice input (mic), "/" shortcut.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { searchWiki } from '../services/wiki'
import { useDebounced } from '../composables/useDebounced'
import { useVoiceInput } from '../composables/useVoice'
import { useRecent } from '../composables/useRecent'
import { useI18n } from '../i18n'

const { t } = useI18n()
const router = useRouter()
const input = ref(null)
const query = ref('')
const debounced = useDebounced(query, 250)
const results = ref([])
const open = ref(false)
const busy = ref(false)
const active = ref(-1)
const voice = useVoiceInput()
const recent = useRecent()
let ctrl

// With an empty box the dropdown shows recent searches instead of results.
const showRecent = computed(() => !query.value.trim() && recent.items.value.length > 0)
const list = computed(() => (showRecent.value ? recent.items.value : results.value))

async function runSearch(q) {
  ctrl?.abort()
  if (!q.trim()) {
    results.value = []
    busy.value = false
    return []
  }
  ctrl = new AbortController()
  busy.value = true
  try {
    results.value = await searchWiki(q, { signal: ctrl.signal })
    active.value = -1
    open.value = true
    return results.value
  } catch (e) {
    if (e.name !== 'AbortError') results.value = []
    return []
  } finally {
    busy.value = false
  }
}

watch(debounced, runSearch)

function go(item) {
  recent.add({ title: item.title, name: item.name, universe: item.universe, thumb: item.thumb })
  open.value = false
  query.value = ''
  results.value = []
  input.value?.blur()
  router.push(`/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`)
}

function submit() {
  const picked = list.value[active.value] || list.value[0]
  if (picked) go(picked)
  else if (query.value.trim()) go({ title: query.value.trim(), name: query.value.trim() })
}

function move(d) {
  if (!list.value.length) return
  open.value = true
  active.value = (active.value + d + list.value.length) % list.value.length
}

const onBlur = () => setTimeout(() => (open.value = false), 150)

// ---- voice: fill the box live, search on final, jump straight in when the top hit is an exact match
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
async function onVoiceFinal(text) {
  query.value = text
  const res = await runSearch(text)
  if (res[0] && norm(res[0].name) === norm(text)) go(res[0])
  else open.value = res.length > 0
}
const toggleMic = () => (voice.listening.value ? voice.stop() : voice.start(onVoiceFinal))
watch(voice.transcript, (t) => voice.listening.value && t && (query.value = t))

// "/" focuses the search from anywhere
function onKey(e) {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
  if (/^(input|textarea|select)$/i.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return
  e.preventDefault()
  input.value?.focus()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <form class="search" role="search" @submit.prevent="submit">
    <svg class="search__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 4a6 6 0 1 0 3.5 10.9l4.8 4.8 1.4-1.4-4.8-4.8A6 6 0 0 0 10 4zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" />
    </svg>
    <input
      ref="input"
      v-model="query"
      type="search"
      enterkeyhint="search"
      :placeholder="voice.listening.value ? t('search.listening') : t('search.placeholder')"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      :aria-label="t('search.label')"
      :title="t('common.skipHint')"
      aria-autocomplete="list"
      :aria-expanded="open && list.length > 0"
      @focus="open = list.length > 0"
      @blur="onBlur"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.esc="open = false"
    />
    <span v-if="busy" class="search__busy" aria-hidden="true" />
    <button
      v-if="voice.supported"
      type="button"
      class="mic"
      :class="{ 'is-on': voice.listening.value }"
      :aria-pressed="voice.listening.value"
      :aria-label="voice.listening.value ? t('search.micStop') : t('search.micStart')"
      :title="voice.listening.value ? t('search.micStop') : t('search.micStart')"
      @click="toggleMic"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z" />
      </svg>
    </button>
    <button
      v-if="voice.supported"
      type="button"
      class="lang"
      :title="t('search.voiceLang', { lang: voice.lang.value })"
      :aria-label="t('search.voiceLang', { lang: voice.lang.value })"
      @click="voice.toggleLang"
    >
      {{ voice.lang.value.slice(0, 2).toUpperCase() }}
    </button>

    <p v-if="voice.error.value" class="search__err" role="alert">{{ t(voice.error.value) }}</p>

    <ul v-if="open && list.length" class="suggest" role="listbox">
      <li v-if="showRecent" class="suggest__head" role="presentation">
        {{ t('search.recent') }}
        <button type="button" @mousedown.prevent="recent.clear()">{{ t('search.clear') }}</button>
      </li>
      <li
        v-for="(r, i) in list"
        :key="r.id || r.title"
        role="option"
        :aria-selected="i === active"
        :class="{ 'is-active': i === active }"
        @mousedown.prevent="go(r)"
      >
        <img v-if="r.thumb" :src="r.thumb" alt="" loading="lazy" />
        <span v-else class="suggest__ph" />
        <span class="suggest__txt">
          <strong>{{ r.name }}</strong>
          <small v-if="r.universe">{{ r.universe }}</small>
        </span>
      </li>
    </ul>
  </form>
</template>

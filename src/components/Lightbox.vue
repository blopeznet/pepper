<script setup>
// Full-screen image viewer. v-model = index of the open image (-1 = closed).
// Keys: Esc / arrows. Touch: swipe. Click image toggles zoom. Focus returns to the opener on close.
// items: [{ id, thumb, full?, original?, caption?, tag? }]
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from '../i18n'

const { t } = useI18n()

const props = defineProps({
  items: { type: Array, required: true },
  modelValue: { type: Number, default: -1 }
})
const emit = defineEmits(['update:modelValue'])

const open = computed(() => props.modelValue >= 0 && props.modelValue < props.items.length)
const current = computed(() => props.items[props.modelValue])
const loaded = ref(false)
const zoomed = ref(false)
const closeBtn = ref(null)
const strip = ref(null)
let opener = null
let startX = 0
let startY = 0

const go = (i) => emit('update:modelValue', (i + props.items.length) % props.items.length)
const next = () => go(props.modelValue + 1)
const prev = () => go(props.modelValue - 1)
const close = () => emit('update:modelValue', -1)

function onKey(e) {
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
}

function onDown(e) {
  startX = e.clientX
  startY = e.clientY
}
function onUp(e) {
  if (zoomed.value) return
  const dx = e.clientX - startX
  const dy = e.clientY - startY
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? next() : prev()
}

// in fit mode the <img> box fills the stage: a click on the empty margin closes, on the picture zooms
function onImageClick(e) {
  const { clientWidth: w, clientHeight: h, naturalWidth: nw, naturalHeight: nh } = e.target
  if (!zoomed.value && nw && nh) {
    const scale = Math.min(w / nw, h / nh)
    if (Math.abs(e.offsetX - w / 2) > (nw * scale) / 2 || Math.abs(e.offsetY - h / 2) > (nh * scale) / 2) return close()
  }
  zoomed.value = !zoomed.value
}

const preload = (i) => {
  const it = props.items[(i + props.items.length) % props.items.length]
  if (it) new Image().src = it.full || it.thumb
}

watch(open, async (v) => {
  if (v) {
    opener = document.activeElement
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    await nextTick()
    closeBtn.value?.focus()
  } else {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKey)
    zoomed.value = false
    opener?.focus?.()
  }
})

watch(
  () => props.modelValue,
  async (i) => {
    loaded.value = false
    zoomed.value = false
    if (i < 0) return
    preload(i + 1)
    preload(i - 1)
    await nextTick()
    strip.value?.querySelector('.is-current')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="lb" role="dialog" aria-modal="true" :aria-label="t('lightbox.aria')">
      <div class="lb__bar">
        <span class="lb__count">{{ modelValue + 1 }} / {{ items.length }}</span>
        <span class="lb__spacer" />
        <a
          v-if="current.original || current.full"
          class="lb__btn"
          :href="current.original || current.full"
          target="_blank"
          rel="noopener noreferrer"
          :title="t('lightbox.originalTitle')"
        >
          {{ t('lightbox.original') }}
        </a>
        <button class="lb__btn" type="button" @click="zoomed = !zoomed">{{ zoomed ? t('lightbox.fit') : t('lightbox.zoom') }}</button>
        <button ref="closeBtn" class="lb__btn lb__btn--close" type="button" :aria-label="t('common.close')" @click="close">✕</button>
      </div>

      <div class="lb__stage" :class="{ 'is-zoomed': zoomed }" @click.self="close">
        <button v-if="items.length > 1" class="lb__nav lb__nav--prev" type="button" :aria-label="t('common.prev')" @click="prev">‹</button>
        <div v-if="!loaded" class="lb__loading" aria-hidden="true"><span /><span /><span /></div>
        <img
          :key="current.full || current.thumb"
          class="lb__img"
          :class="{ 'is-loaded': loaded }"
          :src="current.full || current.thumb"
          :alt="current.caption || ''"
          draggable="false"
          @load="loaded = true"
          @click="onImageClick"
          @pointerdown="onDown"
          @pointerup="onUp"
        />
        <button v-if="items.length > 1" class="lb__nav lb__nav--next" type="button" :aria-label="t('common.next')" @click="next">›</button>
      </div>

      <p v-if="current.caption || current.tag" class="lb__caption">
        <span v-if="current.tag" class="chip">{{ current.tag }}</span>
        {{ current.caption }}
      </p>

      <div v-if="items.length > 1" ref="strip" class="lb__strip">
        <button
          v-for="(it, i) in items"
          :key="it.id"
          type="button"
          :class="{ 'is-current': i === modelValue }"
          :aria-label="t('lightbox.image', { n: i + 1 })"
          @click="go(i)"
        >
          <img :src="it.thumb" alt="" loading="lazy" />
        </button>
      </div>
    </div>
  </Teleport>
</template>

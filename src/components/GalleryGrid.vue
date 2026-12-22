<script setup>
// Image gallery as cards (thumbnail, tag, caption) with a lightbox. Shared by the wiki detail and Tumblr gallery.
// items: [{ id, thumb, full, original?, caption?, tag? }]
import { computed, ref } from 'vue'
import { useI18n } from '../i18n'
import Lightbox from './Lightbox.vue'

const { t } = useI18n()

const props = defineProps({
  items: { type: Array, required: true },
  initial: { type: Number, default: 12 },
  title: { type: String, default: '' }
})

const shown = ref(props.initial)
const index = ref(-1)
const visible = computed(() => props.items.slice(0, shown.value))

defineExpose({ openAt: (i) => (index.value = i) })
</script>

<template>
  <div class="gal">
    <div class="gal__grid">
      <button v-for="(it, i) in visible" :key="it.id" class="shot-card" type="button" @click="index = i">
        <span class="shot-card__media">
          <img :src="it.thumb" :alt="it.caption || title" loading="lazy" decoding="async" />
        </span>
        <span class="shot-card__body">
          <span v-if="it.tag" class="shot-card__tag" :data-tr="/^[#@]/.test(it.tag) ? null : ''">{{ it.tag }}</span>
          <span v-if="it.caption" class="shot-card__cap" data-tr>{{ it.caption }}</span>
        </span>
      </button>
    </div>
    <div v-if="items.length > shown" class="gal__more">
      <button class="btn btn--ghost" type="button" @click="shown += props.initial">
        {{ t('common.showMore', { n: items.length - shown }) }}
      </button>
    </div>
    <Lightbox v-model="index" :items="items" />
  </div>
</template>

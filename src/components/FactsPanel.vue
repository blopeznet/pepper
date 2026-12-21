<script setup>
// Infobox as collapsible groups. groups: [{ key?, title, items: [{ label, html }] }]; `key` marks translatable titles.
import { useI18n } from '../i18n'

defineProps({ groups: { type: Array, required: true }, openFirst: { type: Boolean, default: true } })
const { t } = useI18n()
</script>

<template>
  <div class="facts">
    <details v-for="(g, i) in groups" :key="g.key || g.title" class="facts__group" :open="openFirst && i === 0">
      <summary>
        <span class="comic-sub">{{ g.key ? t(`wiki.${g.key}`) : g.title }}</span>
        <span class="facts__n">{{ g.items.length }}</span>
      </summary>
      <dl>
        <div v-for="it in g.items" :key="it.label" class="facts__row">
          <dt>{{ it.label }}</dt>
          <dd v-html="it.html" />
        </div>
      </dl>
    </details>
  </div>
</template>

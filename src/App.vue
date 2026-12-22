<script setup>
// App shell: top bar (brand, toggles, search, breadcrumbs), offline banner, routed page, footer, bottom tab bar.
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useNavHistory } from './composables/useNavHistory'
import { useRecent } from './composables/useRecent'
import { useOnline } from './composables/useOnline'
import { useI18n } from './i18n'
import SearchBox from './components/SearchBox.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import LangToggle from './components/LangToggle.vue'
import BackToTop from './components/BackToTop.vue'
import TranslateButton from './components/TranslateButton.vue'
import { tumblrEnabled } from './services/config'
import NavTrail from './components/NavTrail.vue'

const { t } = useI18n()
const online = useOnline()
// views showing external English content
const TRANSLATABLE = ['newsList', 'news', 'wiki', ...(tumblrEnabled() ? ['gallery'] : [])]
const route = useRoute()
const { lastWiki } = useNavHistory()
const recent = useRecent()
// the wiki has no index page: reopen the last article, else the latest search
const wikiTarget = computed(
  () => lastWiki.value || `/wiki/${(recent.items.value[0]?.title || 'Spider-Man').replace(/ /g, '_')}`
)
</script>

<template>
  <header class="topbar">
    <div class="topbar__inner">
      <RouterLink to="/" class="brand" :aria-label="t('app.brandHome')">
        <span class="brand__mark">P</span>
        <span class="brand__name">P.E.P.P.E.R</span>
      </RouterLink>
      <div class="topbar__toggles">
        <ThemeToggle />
        <LangToggle />
      </div>
      <SearchBox class="topbar__search" />
    </div>
    <NavTrail />
  </header>

  <p v-if="!online" class="banner" role="status">{{ t('app.offline') }}</p>

  <main class="page">
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </main>

  <BackToTop />
  <TranslateButton v-if="TRANSLATABLE.includes(route.name)" :key="route.fullPath" scope="main.page" />

  <nav class="tabs" :aria-label="t('app.mainNav')">
    <RouterLink to="/" class="tab" :class="{ 'is-active': route.name === 'home' }" active-class="" exact-active-class="">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M13 8l1.1 2.9L17 12l-2.9 1.1L13 16l-1.1-2.9L9 12l2.9-1.1z"/></svg>
      <span>{{ t('app.chat') }}</span>
    </RouterLink>
    <RouterLink to="/news" class="tab" :class="{ 'is-active': route.name === 'newsList' || route.name === 'news' }" active-class="" exact-active-class="">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4a15 15 0 0 1 15 15M5 10.5a8.5 8.5 0 0 1 8.5 8.5"/><circle cx="6.5" cy="17.5" r="1.8"/></svg>
      <span>{{ t('app.news') }}</span>
    </RouterLink>
    <RouterLink :to="wikiTarget" class="tab" :class="{ 'is-active': route.name === 'wiki' }" active-class="" exact-active-class="">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/></svg>
      <span>{{ t('app.wiki') }}</span>
    </RouterLink>
    <RouterLink to="/gallery" class="tab" :class="{ 'is-active': route.name === 'gallery' }" active-class="" exact-active-class="">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M11 6.5v7.5a3 3 0 0 0 4 2.8M8.5 10H15"/></svg>
      <span>{{ t('app.gallery') }}</span>
    </RouterLink>
  </nav>

  <footer class="footer">{{ t('app.footer') }}</footer>
</template>

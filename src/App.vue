<script setup>
// App shell: top bar (brand, theme/language toggles, search, tabs), offline banner, routed page, footer.
import { useOnline } from './composables/useOnline'
import { useI18n } from './i18n'
import SearchBox from './components/SearchBox.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import LangToggle from './components/LangToggle.vue'
import BackToTop from './components/BackToTop.vue'

const { t } = useI18n()
const online = useOnline()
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
      <nav class="tabs" :aria-label="t('app.mainNav')">
        <RouterLink to="/" class="tab" active-class="" exact-active-class="is-active">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h13a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3V5zm3 4v2h10V9H7zm0 4v2h7v-2H7z"/></svg>
          <span>{{ t('app.news') }}</span>
        </RouterLink>
        <RouterLink to="/gallery" class="tab" active-class="is-active">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4V5zm2 2v7l3-3 3 3 4-4 2 2V7H6zm3 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z"/></svg>
          <span>{{ t('app.gallery') }}</span>
        </RouterLink>
      </nav>
    </div>
  </header>

  <p v-if="!online" class="banner" role="status">{{ t('app.offline') }}</p>

  <main class="page">
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </main>

  <BackToTop />

  <footer class="footer">{{ t('app.footer') }}</footer>
</template>

// Vite config. VITE_BASE sets the public base path (GitHub Pages project sites live under /<repo>/).
import { copyFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages has no SPA fallback: serving index.html as 404.html makes deep links (/wiki/...) work on reload.
const spaFallback = () => ({
  name: 'spa-404-fallback',
  apply: 'build',
  closeBundle() {
    copyFileSync('dist/index.html', 'dist/404.html')
  }
})

export default defineConfig({
  // VITE_BASE=/pepper/ for GitHub Pages project sites, '/' otherwise
  base: process.env.VITE_BASE || '/',
  plugins: [vue(), spaFallback()],
  test: { environment: 'jsdom' }
})

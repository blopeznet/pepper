// Routes. Views other than Home are lazy-loaded. History base comes from Vite's BASE_URL (GitHub Pages subpath).
// `/wiki/:title(.*)` accepts titles with parentheses and slashes, e.g. Peter_Parker_(Earth-616).
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/news/:id', name: 'news', component: () => import('../views/NewsView.vue') },
    { path: '/wiki/:title(.*)', name: 'wiki', component: () => import('../views/WikiView.vue') },
    { path: '/gallery', name: 'gallery', component: () => import('../views/GalleryView.vue') },
    { path: '/:pathMatch(.*)*', name: 'notfound', component: () => import('../views/NotFoundView.vue') }
  ],
  scrollBehavior: (to, from, saved) => saved || { top: 0 }
})

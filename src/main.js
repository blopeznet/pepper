// App entry: bundled comic fonts, global styles, router, mount.
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@fontsource/bangers/400.css'
import '@fontsource/comic-neue/400.css'
import '@fontsource/comic-neue/400-italic.css'
import '@fontsource/comic-neue/700.css'
import './assets/main.css'
import './assets/detail.css'

createApp(App).use(router).mount('#app')

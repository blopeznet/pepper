// App entry: bundled comic fonts, global styles, router, mount.
import { createApp } from 'vue'
import App from './App.vue'
import { trackNavigation } from './composables/useNavHistory'
import router from './router'
import '@fontsource/bangers/400.css'
import '@fontsource/comic-neue/400.css'
import '@fontsource/comic-neue/400-italic.css'
import '@fontsource/comic-neue/700.css'
import './assets/main.css'
import './assets/detail.css'

trackNavigation(router)
createApp(App).use(router).mount('#app')

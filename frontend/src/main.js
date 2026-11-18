import { createApp } from 'vue'
import { createPinia } from 'pinia'

// 1. Styles (the order matters!)
import './assets/css/normalize.css' 
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './style.css' 
// #147 (FE3): the design tokens and base styles come after the old styles, so
// they win where both set the same thing; Bootstrap follows the tokens
import '@fontsource-variable/inter'
import './styles/tokens.css'
import './styles/base.css'
import './styles/bootstrap-theme.css'

// 2. Main components
import App from './App.vue'
import { i18n } from './i18n'
import router from './router'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { setAuthStore } from '@/api/httpClient'

// 2b. Auth store configuration
const pinia = createPinia()

// 3. Create the app instance
const app = createApp(App)

// 3b. Global Error Handler
app.config.errorHandler = (err, instance, info) => {
  console.error('Vue Error:', err, info)
}

// 4. Register the plugins
app.use(pinia)
app.use(i18n)
app.use(router)

// 4a. #147 FE4: this browser's last language until the user's comes from the server
useSettingsStore().initLanguage()

// 4b. Initialize the auth store after Pinia
const authStore = useAuthStore()
setAuthStore(authStore)

// 5. Mount the app on the HTML element with id="app"
app.mount('#app')
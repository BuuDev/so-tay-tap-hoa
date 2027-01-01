import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import { createApp } from 'vue'
import { askToKeepBook, startUpdates } from './composition/shop'
import './presentation/shared/styles/tokens.css'
import './presentation/shared/styles/base.css'
import App from './presentation/shop/App.vue'

createApp(App).mount('#app')

askToKeepBook()

if (import.meta.env.PROD) startUpdates()

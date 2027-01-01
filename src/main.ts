import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import { createApp } from 'vue'
import { startUpdates } from './composition/device'
import App from './presentation/App.vue'
import './presentation/style.css'

createApp(App).mount('#app')

// Asks the browser to keep the book even when the device runs low on space.
navigator.storage?.persist?.().catch((error: unknown) => console.error('Không xin được quyền lưu bền', error))

if (import.meta.env.PROD) startUpdates()

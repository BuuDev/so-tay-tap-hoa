import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import { createApp } from 'vue'
import App from './presentation/App.vue'
import './presentation/style.css'

createApp(App).mount('#app')

// Asks the browser to keep the book even when the device runs low on space.
navigator.storage?.persist?.().catch((error: unknown) => console.error('Không xin được quyền lưu bền', error))

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((error: unknown) => console.error('Không bật được chế độ dùng không cần mạng', error))
  })
}

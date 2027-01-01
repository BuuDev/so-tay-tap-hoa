import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import { createApp } from 'vue'
import AdminApp from './presentation/admin/AdminApp.vue'
import './presentation/shared/styles/tokens.css'
import './presentation/shared/styles/base.css'

createApp(AdminApp).mount('#app')

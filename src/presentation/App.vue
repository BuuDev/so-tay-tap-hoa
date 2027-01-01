<script setup lang="ts">
import { PhCalendarDots, PhChartBar, PhClipboardText, PhGear, PhNotePencil } from '@phosphor-icons/vue'
import { computed, onMounted, onUnmounted, watchEffect, type Component } from 'vue'
import storeImage from './assets/convenience_store_3d.png'
import AskDialog from './components/AskDialog.vue'
import LedgerPrint from './components/LedgerPrint.vue'
import ToastBar from './components/ToastBar.vue'
import { refreshToday, settings, view, type ViewName } from '../composition/store'
import MonthView from './views/MonthView.vue'
import SettingsView from './views/SettingsView.vue'
import TaxView from './views/TaxView.vue'
import TodayView from './views/TodayView.vue'
import YearView from './views/YearView.vue'

const TABS: { name: ViewName; label: string; title: string; icon: Component; page: Component }[] = [
  { name: 'today', label: 'Hôm nay', title: 'Ghi tiền bán hàng', icon: PhNotePencil, page: TodayView },
  { name: 'month', label: 'Tháng', title: 'Xem theo tháng', icon: PhCalendarDots, page: MonthView },
  { name: 'year', label: 'Năm', title: 'Tổng kết năm', icon: PhChartBar, page: YearView },
  { name: 'tax', label: 'Kê khai', title: 'Kê khai thuế', icon: PhClipboardText, page: TaxView },
  { name: 'settings', label: 'Cài đặt', title: 'Cài đặt', icon: PhGear, page: SettingsView },
]

const current = computed(() => TABS.find((tab) => tab.name === view.value) ?? TABS[0]!)

watchEffect(() => {
  document.documentElement.dataset.scale = settings.fontScale
})

function go(name: ViewName) {
  view.value = name
  window.scrollTo({ top: 0 })
}

function onVisible() {
  if (document.visibilityState === 'visible') refreshToday()
}

onMounted(() => document.addEventListener('visibilitychange', onVisible))
onUnmounted(() => document.removeEventListener('visibilitychange', onVisible))
</script>

<template>
  <div class="app">
    <header class="topbar">
      <img :src="storeImage" alt="" />
      <div>
        <h1>{{ current.title }}</h1>
        <p>{{ settings.shopName || 'Sổ doanh thu tạp hoá' }}</p>
      </div>
    </header>

    <main>
      <component :is="current.page" />
    </main>

    <nav class="tabbar" aria-label="Các màn chính">
      <div class="brand">
        <img :src="storeImage" alt="" />
        <span>{{ settings.shopName || 'Sổ doanh thu tạp hoá' }}</span>
      </div>
      <button
        v-for="tab in TABS"
        :key="tab.name"
        type="button"
        class="tab"
        :aria-current="tab.name === view ? 'page' : undefined"
        @click="go(tab.name)"
      >
        <component :is="tab.icon" :weight="tab.name === view ? 'fill' : 'duotone'" />
        {{ tab.label }}
      </button>
    </nav>
  </div>

  <AskDialog />
  <ToastBar />
  <LedgerPrint />
</template>

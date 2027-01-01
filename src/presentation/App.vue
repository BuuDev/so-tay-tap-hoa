<script setup lang="ts">
import { PhArrowsClockwise, PhCalendarDots, PhChartBar, PhClipboardText, PhGear, PhNotePencil } from '@phosphor-icons/vue'
import { computed, onMounted, onUnmounted, ref, watch, watchEffect, type Component } from 'vue'
import storeImage from './assets/convenience_store_3d.png'
import AskDialog from './components/AskDialog.vue'
import LedgerPrint from './components/LedgerPrint.vue'
import ToastBar from './components/ToastBar.vue'
import { newVersionReady, reloadPage } from '../composition/device'
import { refreshToday, settings, todayDraft, view, type ViewName } from '../composition/store'
import { unfinished } from './unfinished'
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

// ----- The line about a new version: never in the way of typing, and never pushing the page down mid-read -----
const versionShown = ref(false)
const inField = ref(false)
const isField = (target: unknown) => target instanceof Element && target.matches('input, textarea, select')
const typing = computed(
  () => inField.value || unfinished.value || todayDraft.amount > 0 || todayDraft.note.trim() !== '',
)
watch(typing, (yes) => {
  if (yes) versionShown.value = false
})

/** Called only when the screen changes anyway: another tab, or the app coming back to the front. */
function offerVersion() {
  // A box removed while it had the cursor may never have reported losing it.
  inField.value = isField(document.activeElement)
  if (newVersionReady.value && !typing.value) versionShown.value = true
}
watch(view, offerVersion, { flush: 'post' })

function onFocusMove(event: FocusEvent) {
  inField.value = event.type === 'focusin' && isField(event.target)
}

function onVisible() {
  if (document.visibilityState !== 'visible') return
  refreshToday()
  offerVersion()
}

onMounted(() => {
  document.addEventListener('visibilitychange', onVisible)
  document.addEventListener('focusin', onFocusMove)
  document.addEventListener('focusout', onFocusMove)
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', onVisible)
  document.removeEventListener('focusin', onFocusMove)
  document.removeEventListener('focusout', onFocusMove)
})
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
      <div v-if="versionShown" class="new-version" role="status">
        <PhArrowsClockwise weight="bold" />
        <span class="grow">Sổ có bản mới. Những gì đã ghi vẫn còn nguyên.</span>
        <button type="button" class="btn btn-sm btn-primary" @click="reloadPage">Dùng bản mới</button>
      </div>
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

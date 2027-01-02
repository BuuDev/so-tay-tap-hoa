<script setup lang="ts">
import { PhCalendarDots, PhChartBar, PhClipboardText, PhGear, PhNotePencil } from '@phosphor-icons/vue'
import type { Component } from 'vue'
import type { MainView } from '../../composition/shop'
import storeImage from '../assets/convenience_store_3d.png'
import { APP, SCREENS } from './app.texts'

defineProps<{ current: MainView; shopName: string }>()
const emit = defineEmits<{ open: [name: MainView] }>()

const TABS: { name: MainView; icon: Component }[] = [
  { name: 'today', icon: PhNotePencil },
  { name: 'month', icon: PhCalendarDots },
  { name: 'year', icon: PhChartBar },
  { name: 'tax', icon: PhClipboardText },
  { name: 'settings', icon: PhGear },
]
</script>

<template>
  <nav class="tabbar" :aria-label="APP.tabs">
    <div class="brand">
      <img :src="storeImage" alt="" />
      <span>{{ shopName }}</span>
    </div>
    <button
      v-for="tab in TABS"
      :key="tab.name"
      type="button"
      class="tab pressable"
      :aria-current="tab.name === current ? 'page' : undefined"
      @click="emit('open', tab.name)"
    >
      <component :is="tab.icon" :weight="tab.name === current ? 'fill' : 'duotone'" />
      {{ SCREENS[tab.name].label }}
    </button>
  </nav>
</template>

<style scoped>
.tabbar {
  position: fixed;
  inset: auto 0 0 0;
  z-index: 10;
  display: flex;
  height: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
  padding: 0.25rem calc(0.2rem + env(safe-area-inset-right)) calc(0.25rem + env(safe-area-inset-bottom))
    calc(0.2rem + env(safe-area-inset-left));
  background: var(--bar-bg);
  border-top: 1px solid var(--line);
}
.brand {
  display: none;
}
.tab {
  flex: 1;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 0.1rem;
  min-height: var(--tap);
  padding: 0 0.1rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--muted);
  /* On one line in every size, or the bar would outgrow the room kept for it. */
  font-size: min(var(--text-tab), 4vw);
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}
.tab svg {
  width: 1.6rem;
  height: 1.6rem;
}
.tab[aria-current='page'] {
  color: var(--primary-dark);
  background: var(--primary-soft);
}
/* With room for it, the tabs become a menu down the side. */
@media (min-width: 900px) and (min-height: 501px) {
  .tabbar {
    inset: 0 auto 0 0;
    width: var(--side-w);
    height: auto;
    flex-direction: column;
    gap: 0.3rem;
    padding: 1.2rem 0.8rem;
    border-top: 0;
    border-right: 1px solid var(--line);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 1rem;
    padding: 0 0.4rem;
    font-weight: 700;
    line-height: 1.25;
  }
  .brand img {
    width: 2.8rem;
    height: 2.8rem;
  }
  .tab {
    flex: none;
    grid-auto-flow: column;
    justify-content: start;
    align-items: center;
    gap: 0.7rem;
    min-height: 3rem;
    padding: 0.5rem 0.8rem;
    font-size: var(--text-md);
  }
}
</style>

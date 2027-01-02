<script setup lang="ts">
import { PhArrowsClockwise } from '@phosphor-icons/vue'
import type { Component } from 'vue'
import { leaveSignIn, reloadPage, view, type ViewName } from '../../composition/shop'
import { BaseButton, NoticeBar } from '../shared/components'
import { APP } from './app.texts'
import MonthView from './month/MonthView.vue'
import AppQuestion from './shared/AppQuestion.vue'
import AppToast from './shared/AppToast.vue'
import SettingsView from './settings/SettingsView.vue'
import LedgerPrint from './shared/LedgerPrint.vue'
import SignInView from './signin/SignInView.vue'
import TabBar from './TabBar.vue'
import TaxView from './tax/TaxView.vue'
import TodayView from './today/TodayView.vue'
import TopBar from './TopBar.vue'
import { useApp } from './useApp'
import { useNewVersion } from './useNewVersion'
import YearView from './year/YearView.vue'

const PAGES: Record<ViewName, Component> = {
  today: TodayView,
  month: MonthView,
  year: YearView,
  tax: TaxView,
  settings: SettingsView,
  signin: SignInView,
}

const { shopName, title, subtitle, namedOnPage, period, motion, open } = useApp()
const versionShown = useNewVersion()
</script>

<template>
  <!-- An iPhone shows the pressed look of a button only where something listens for a touch. -->
  <div :class="['app', { alone: view === 'signin' }]" @touchstart.passive="() => {}">
    <TopBar
      :title="title"
      :subtitle="subtitle"
      :plain-title="namedOnPage"
      :period="period"
      :with-back="view === 'signin'"
      @back="leaveSignIn"
    />

    <main>
      <NoticeBar v-if="versionShown" class="new-version" tone="ok" live inline>
        <template #icon><PhArrowsClockwise weight="bold" /></template>
        {{ APP.newVersion }}
        <template #actions>
          <BaseButton size="sm" variant="primary" @click="reloadPage">{{ APP.useNewVersion }}</BaseButton>
        </template>
      </NoticeBar>
      <!-- A new element each time: the screen before is gone at once, and only the one that comes moves. -->
      <div :key="view" :class="motion"><component :is="PAGES[view]" /></div>
    </main>

    <TabBar v-if="view !== 'signin'" :current="view" :shop-name="shopName" @open="open" />
  </div>

  <AppQuestion />
  <AppToast />
  <LedgerPrint />
</template>

<style scoped>
.app {
  min-height: 100dvh;
  padding-bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
}
/* Without the tabs there is no room to keep for them. */
.app.alone {
  padding-bottom: env(safe-area-inset-bottom);
}
/* Its screen comes in from the right: that must not make the page wider for a moment. */
.app.alone main {
  overflow-x: clip;
}
/* Only a fade between tabs: a screen that moved up or down would be scrolled to the wrong place by `openPart`. */
.switch {
  animation: fade-in var(--dur-fast) var(--ease-out);
}
.push {
  animation: from-right var(--dur-push) var(--ease-ios);
}
.pop {
  animation: from-left var(--dur-leave) var(--ease-ios);
}
@keyframes from-right {
  from {
    opacity: 0;
    transform: translateX(var(--shift-push));
  }
}
@keyframes from-left {
  from {
    opacity: 0;
    transform: translateX(calc(-1 * var(--shift-push)));
  }
}
.new-version {
  width: calc(100% - 2 * var(--gutter));
  max-width: 42rem;
  margin: 1rem auto 0;
  border: 2px solid var(--primary);
  font-weight: 600;
}
/* As low as it can be: it must not push the button that writes the money down out of view. */
@media (max-width: 620px) {
  .new-version {
    margin-top: var(--space-3);
    padding: var(--space-2) var(--space-4);
    font-size: var(--text-sm);
    line-height: 1.3;
  }
  .new-version > :deep(svg) {
    display: none;
  }
}
@media (min-width: 900px) and (min-height: 501px) {
  .app {
    padding-bottom: 0;
    padding-left: var(--side-w);
  }
  .app.alone {
    padding-left: 0;
  }
}
</style>

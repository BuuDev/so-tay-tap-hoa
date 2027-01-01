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

const { shopName, title, period, open } = useApp()
const versionShown = useNewVersion()
</script>

<template>
  <div :class="['app', { alone: view === 'signin' }]">
    <TopBar :title="title" :shop-name="shopName" :period="period" :with-back="view === 'signin'" @back="leaveSignIn" />

    <main>
      <NoticeBar v-if="versionShown" class="new-version" tone="ok" live>
        <template #icon><PhArrowsClockwise weight="bold" /></template>
        {{ APP.newVersion }}
        <template #actions>
          <BaseButton size="sm" variant="primary" @click="reloadPage">{{ APP.useNewVersion }}</BaseButton>
        </template>
      </NoticeBar>
      <component :is="PAGES[view]" />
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
main {
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}
.new-version {
  width: calc(100% - 2rem);
  max-width: 42rem;
  margin: 1rem auto 0;
  border: 2px solid var(--primary);
  font-weight: 600;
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

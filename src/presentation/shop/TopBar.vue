<script setup lang="ts">
import { PhCaretLeft } from '@phosphor-icons/vue'
import { BaseButton, PageHeader } from '../shared/components'
import { APP } from './app.texts'
import PeriodNav from './shared/PeriodNav.vue'
import type { Period } from './shared/periods'

defineProps<{
  title: string
  subtitle?: string
  /** The screen has its name on the page itself. */
  plainTitle: boolean
  /** The way to the one before and after it then stands in the place of the title. */
  period: Period | null
  /** The screen has no tab: this button is the way out of it. */
  withBack: boolean
}>()
const emit = defineEmits<{ back: [] }>()
</script>

<template>
  <PageHeader
    :class="['topbar', { 'with-back': withBack }]"
    tone="bar"
    :title="title"
    :subtitle="subtitle"
    :title-unseen="period !== null"
    :plain-title="plainTitle"
  >
    <template v-if="withBack" #image>
      <BaseButton size="sm" class="back" @click="emit('back')">
        <template #icon><PhCaretLeft weight="bold" aria-hidden="true" /></template>
        {{ APP.back }}
      </BaseButton>
    </template>
    <template v-if="period" #default><PeriodNav :period="period" place="bar" /></template>
  </PageHeader>
</template>

<style scoped>
.back {
  flex: none;
  white-space: nowrap;
}
/* A screen wide enough for the menu at the side needs no bar at the top, unless it holds the way back. */
@media (min-width: 900px) and (min-height: 501px) {
  .topbar:not(.with-back) {
    display: none;
  }
}
</style>

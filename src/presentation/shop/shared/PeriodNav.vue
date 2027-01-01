<script setup lang="ts">
import { PeriodSwitcher } from '../../shared/components'
import type { Period } from './periods'

/** A narrow screen has it in the bar at the top; a wide one has no such bar, so there it stands on the page. */
defineProps<{ period: Period; place: 'bar' | 'page' }>()
</script>

<template>
  <PeriodSwitcher
    :class="`in-${place}`"
    :label="place === 'bar' ? period.shortLabel : period.label"
    :prev-label="period.prevLabel"
    :next-label="period.nextLabel"
    :next-disabled="period.atEnd"
    @prev="period.move(-1)"
    @next="period.move(1)"
  />
</template>

<style scoped>
.in-page {
  display: none;
}
@media (min-width: 900px) and (min-height: 501px) {
  .in-page {
    display: flex;
  }
}
</style>

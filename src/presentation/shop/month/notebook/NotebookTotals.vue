<script setup lang="ts">
import { formatVnd, type MonthProgress } from '../../../../domain/revenue'
import { countedDays } from '../month.texts'
import { TABLE } from './notebook.texts'

defineProps<{ month: number; total: number; progress: MonthProgress }>()
</script>

<template>
  <div class="totals">
    <div class="bar" aria-live="polite">
      <strong>{{ TABLE.sum(month) }}</strong>
      <strong class="money">{{ formatVnd(total) }}</strong>
    </div>
    <p class="counted small muted">{{ countedDays(progress) }}</p>
  </div>
</template>

<style scoped>
/* Steps aside, so the bar sticks within the whole table and not within these two lines. */
.totals {
  display: contents;
}
/* One thin line: everything it covers is a day that cannot be seen. */
.bar {
  position: sticky;
  bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
  z-index: 3;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.25rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--primary-dark);
  color: var(--on-solid);
  /* Covers the strip down to the tabs, where slices of the rows would show. */
  box-shadow: 0 0.4rem 0 var(--bg);
  font-size: min(var(--text-sm), 4.6vw);
  white-space: nowrap;
}
.money {
  font-size: 1.15em;
}
.counted {
  padding-inline: 0.8rem;
}
.counted::first-letter {
  text-transform: uppercase;
}
@media (min-width: 900px) and (min-height: 501px) {
  .bar {
    bottom: 0.8rem;
    box-shadow: none;
  }
}
</style>

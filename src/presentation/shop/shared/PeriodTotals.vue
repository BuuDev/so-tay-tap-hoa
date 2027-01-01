<script setup lang="ts">
import { formatVnd, type Totals } from '../../../domain/revenue'
import { BaseCard, StatRow } from '../../shared/components'
import { METHODS } from './methods'

/** What a month or a year brought in, and how much of it was cash and transfer. */
defineProps<{ label: string; totals: Totals }>()
</script>

<template>
  <BaseCard class="totals-card">
    <div>
      <p class="muted small">{{ label }}</p>
      <p class="big-money">{{ formatVnd(totals.total) }}</p>
    </div>
    <div class="methods">
      <StatRow
        v-for="method in METHODS"
        :key="method.value"
        :label="method.label"
        :value="formatVnd(totals[method.value])"
        :tone="method.tone"
      >
        <template #icon><component :is="method.icon" weight="duotone" /></template>
      </StatRow>
    </div>
  </BaseCard>
</template>

<style scoped>
.totals-card {
  gap: var(--space-3);
}
/* A figure under its label has to stay nearer to it than to the label that follows. */
.methods {
  display: grid;
  gap: var(--space-3);
}
/* On a phone the icons would push the larger of the two amounts to a line of its own. */
@media (max-width: 620px) {
  .totals-card :deep(.label svg) {
    display: none;
  }
}
.big-money {
  font-size: var(--text-money);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  color: var(--primary-dark);
  white-space: nowrap;
}
</style>

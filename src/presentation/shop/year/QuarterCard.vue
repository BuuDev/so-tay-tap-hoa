<script setup lang="ts">
import { PhSquaresFour } from '@phosphor-icons/vue'
import { formatVnd } from '../../../domain/revenue'
import { BaseCard, StatRow } from '../../shared/components'
import { YEAR } from './year.texts'

/** Totals of quarter 1..4. */
defineProps<{ quarters: number[] }>()
</script>

<template>
  <BaseCard class="quarters" :title="YEAR.quarters">
    <template #icon><PhSquaresFour weight="duotone" /></template>
    <StatRow v-for="(total, index) in quarters" :key="index" :label="YEAR.quarter(index)" :value="formatVnd(total)">
      <template #label>
        <span>
          {{ YEAR.quarter(index) }}
          <span class="months">{{ YEAR.quarterMonths(index) }}</span>
        </span>
      </template>
    </StatRow>
  </BaseCard>
</template>

<style scoped>
.quarters {
  gap: var(--space-3);
}
.months {
  display: block;
  font-size: var(--text-sm);
}
</style>

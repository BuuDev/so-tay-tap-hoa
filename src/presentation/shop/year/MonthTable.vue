<script setup lang="ts">
import { PhTable } from '@phosphor-icons/vue'
import { BaseCard } from '../../shared/components'
import { PARTS } from '../shared/openPart'
import MonthTableRow from './MonthTableRow.vue'
import type { YearMonthRow } from './useYearView'
import { MONTHS } from './year.texts'

defineProps<{ months: YearMonthRow[] }>()
const emit = defineEmits<{ open: [month: number]; copy: [month: number]; writeTotal: [month: number] }>()
</script>

<template>
  <BaseCard :id="PARTS.months" class="part" :title="MONTHS.title">
    <template #icon><PhTable weight="duotone" /></template>
    <!-- Each line names its own figures for a screen reader; the heads are for the eye. -->
    <div class="heads small muted" aria-hidden="true">
      <span>{{ MONTHS.month }}</span>
      <span>{{ MONTHS.cash }}</span>
      <span>{{ MONTHS.transferHead }}</span>
      <span>{{ MONTHS.total }}</span>
    </div>
    <ul class="list">
      <MonthTableRow
        v-for="month in months"
        :key="month.month"
        :month="month"
        @open="emit('open', month.month)"
        @copy="emit('copy', month.month)"
        @write-total="emit('writeTotal', month.month)"
      />
    </ul>
  </BaseCard>
</template>

<style scoped>
.part {
  --month-columns: 6rem repeat(3, minmax(0, 1fr)) 9rem;
}
.heads {
  display: none;
}
@media (min-width: 1024px) and (min-height: 501px) {
  .heads {
    display: grid;
    grid-template-columns: var(--month-columns);
    gap: 0.8rem;
    font-weight: 600;
  }
  .heads span + span {
    text-align: right;
  }
}
</style>

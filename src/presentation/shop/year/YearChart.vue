<script setup lang="ts">
import { PhChartBar } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { bestMonth, formatVnd, type YearSummary } from '../../../domain/revenue'
import { BaseCard } from '../../shared/components'
import { CHART } from './year.texts'

const props = defineProps<{ summary: YearSummary }>()

const best = computed(() => bestMonth(props.summary))

/** A month with little still shows a sliver, so it does not look empty. */
const heightOf = (total: number) => `${Math.max(3, (total / Math.max(1, best.value.total)) * 100)}%`
</script>

<template>
  <BaseCard :title="CHART.title">
    <template #icon><PhChartBar weight="duotone" /></template>
    <p v-if="summary.total === 0" class="muted">{{ CHART.none(summary.year) }}</p>
    <template v-else>
      <p class="read">
        <span class="muted">{{ CHART.best(best.month) }}</span>
        <strong class="money">{{ formatVnd(best.total) }}</strong>
      </p>
      <div class="chart" role="img" :aria-label="CHART.label">
        <div v-for="month in summary.months" :key="month.month" :class="['bar', { best: best.month === month.month }]">
          <span class="track">
            <span v-if="month.total > 0" class="fill" :style="{ height: heightOf(month.total) }" />
          </span>
          <span class="tick">{{ month.month }}</span>
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<style scoped>
.read {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.3rem 0.8rem;
}
.chart {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 2px;
  height: 11rem;
  border-bottom: 2px solid var(--line);
}
.bar {
  display: grid;
  grid-template-rows: 1fr auto;
  height: 100%;
}
.track {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 0;
}
.fill {
  width: 62%;
  max-width: 1.6rem;
  border-radius: 4px 4px 0 0;
  background: var(--chart-bar);
}
.bar.best .fill {
  background: var(--primary);
}
.tick {
  text-align: center;
  padding: 0.15rem 0;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--muted);
}
.bar.best .tick {
  color: var(--ink);
}
</style>

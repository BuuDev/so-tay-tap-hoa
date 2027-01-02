<script setup lang="ts">
import { PhScales } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { settings } from '../../../composition/shop'
import { thresholdStatus } from '../../../domain/tax'
import { BaseCard, MoneyText } from '../../shared/components'
import { THRESHOLD, thresholdLine } from './threshold.texts'

const props = defineProps<{ total: number; year: number }>()
const status = computed(() => thresholdStatus(props.total, settings.threshold))
const line = computed(() => thresholdLine(status.value, { ...props, threshold: settings.threshold }))
</script>

<template>
  <BaseCard :title="THRESHOLD.title">
    <template #icon><PhScales weight="duotone" /></template>
    <p class="amount">{{ THRESHOLD.amount(settings.threshold) }}</p>
    <div
      :class="['progress', { near: status.near, over: status.exceeded }]"
      role="progressbar"
      :aria-valuenow="status.percent"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div :style="{ width: `${status.percent}%` }" />
    </div>
    <p>
      <strong v-if="line.first">{{ line.first }}</strong>
      {{ ' ' }}<MoneyText :text="line.rest" />
    </p>
  </BaseCard>
</template>

<style scoped>
/* Belongs to the title it stands under. */
.amount {
  margin-top: calc(-1 * var(--space-4));
}
.progress {
  height: 1rem;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
  overflow: hidden;
}
.progress > div {
  height: 100%;
  min-width: 0.5rem;
  border-radius: var(--radius-pill);
  background: var(--primary);
}
.progress.near > div {
  background: var(--accent);
}
.progress.over > div {
  background: var(--danger);
}
</style>

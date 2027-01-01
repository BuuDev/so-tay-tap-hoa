<script setup lang="ts">
import { PhScales } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { settings } from '../../../composition/shop'
import { thresholdStatus } from '../../../domain/tax'
import { BaseCard } from '../../shared/components'
import { thresholdLine, thresholdTitle } from './threshold.texts'

const props = defineProps<{ total: number; year: number }>()
const status = computed(() => thresholdStatus(props.total, settings.threshold))
const line = computed(() => thresholdLine(status.value, { ...props, threshold: settings.threshold }))
</script>

<template>
  <BaseCard :title="thresholdTitle(settings.threshold)">
    <template #icon><PhScales weight="duotone" /></template>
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
      {{ line.rest }}
    </p>
  </BaseCard>
</template>

<style scoped>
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

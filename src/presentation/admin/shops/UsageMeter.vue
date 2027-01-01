<script setup lang="ts">
import { computed } from 'vue'
import { isNearlyFull } from '../../../domain/account/shopList'
import { StatusBadge } from '../../shared/components'
import { SHOPS_TEXTS } from './shops.texts'

const props = defineProps<{
  used: number
  limit: number
  /** The same two figures in words; the bar only repeats them. */
  text: string
}>()

const nearlyFull = computed(() => isNearlyFull(props.used, props.limit))
const width = computed(() => `${Math.min(100, (props.used / props.limit) * 100)}%`)
</script>

<template>
  <div :class="['meter', { near: nearlyFull }]">
    <span class="text">
      {{ text }}
      <StatusBadge v-if="nearlyFull" tone="warning">{{ SHOPS_TEXTS.nearlyFull }}</StatusBadge>
    </span>
    <div class="track" aria-hidden="true"><div class="fill" :style="{ width }"></div></div>
  </div>
</template>

<style scoped>
.meter {
  display: grid;
  gap: var(--space-1);
}
.text {
  font-variant-numeric: tabular-nums;
}
.track {
  height: 0.4rem;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--surface-2);
  box-shadow: inset 0 0 0 1px var(--line);
}
.fill {
  height: 100%;
  border-radius: inherit;
  background: var(--primary);
}
.near .fill {
  background: var(--accent-strong);
}
</style>

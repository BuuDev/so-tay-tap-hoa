<script setup lang="ts">
import { computed } from 'vue'
import type { PaymentMethod } from '../../../domain/revenue'
import { StatusBadge } from '../../shared/components'
import { METHODS } from './methods'

const props = defineProps<{ method: PaymentMethod }>()
const shown = computed(() => METHODS.find((option) => option.value === props.method))
</script>

<template>
  <StatusBadge v-if="shown" nowrap :tone="shown.tone === 'info' ? 'info' : 'ok'">
    <template #icon><component :is="shown.icon" weight="duotone" /></template>
    {{ shown.label }}
  </StatusBadge>
</template>

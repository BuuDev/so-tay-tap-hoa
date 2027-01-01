<script setup lang="ts">
import type { TypingUnit } from '../../../../domain/revenue'
import { BaseField, SegmentedControl, type SegmentOption } from '../../../shared/components'
import { UNIT } from './notebook.texts'

defineProps<{ unit: TypingUnit }>()
const emit = defineEmits<{ pick: [unit: TypingUnit] }>()

const UNITS: SegmentOption<TypingUnit>[] = [
  { value: 1000, label: UNIT.thousands },
  { value: 1, label: UNIT.full },
]
</script>

<template>
  <BaseField :label="UNIT.title" :hint="UNIT.hint(unit)" group>
    <SegmentedControl :model-value="unit" :options="UNITS" @update:model-value="emit('pick', $event)" />
  </BaseField>
</template>

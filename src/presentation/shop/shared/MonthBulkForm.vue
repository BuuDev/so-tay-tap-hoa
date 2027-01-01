<script setup lang="ts">
import { PhCheckCircle, PhTrash } from '@phosphor-icons/vue'
import { BaseButton } from '../../shared/components'
import AmountInput from './AmountInput.vue'
import { MONTH_BULK } from './monthBulk.texts'
import { useMonthBulkForm } from './useMonthBulkForm'

const props = defineProps<{ yearMonth: string }>()
const emit = defineEmits<{ saved: [] }>()

const { typed, written, mayClose, submit, remove } = useMonthBulkForm(props, () => emit('saved'))
defineExpose({ mayClose })
</script>

<template>
  <form class="stack" @submit.prevent="submit">
    <p class="muted">{{ MONTH_BULK.intro(yearMonth) }}</p>
    <AmountInput id="bulk-cash" v-model="typed.cash" :label="MONTH_BULK.cash" />
    <AmountInput id="bulk-transfer" v-model="typed.transfer" :label="MONTH_BULK.transfer" />
    <BaseButton type="submit" variant="primary" size="lg">
      <template #icon><PhCheckCircle weight="duotone" /></template>
      {{ MONTH_BULK.write }}
    </BaseButton>
    <BaseButton v-if="written > 0" variant="danger-soft" @click="remove">
      <template #icon><PhTrash weight="duotone" /></template>
      {{ MONTH_BULK.remove }}
    </BaseButton>
  </form>
</template>

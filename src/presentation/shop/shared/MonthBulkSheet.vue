<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { BaseSheet } from '../../shared/components'
import { MONTH_BULK } from './monthBulk.texts'
import MonthBulkForm from './MonthBulkForm.vue'

defineProps<{
  /** The month to write a total for ("YYYY-MM"); null keeps the sheet shut. */
  yearMonth: string | null
  /** The month has such a total already. */
  written: boolean
}>()
const emit = defineEmits<{ close: [] }>()

const form = useTemplateRef<InstanceType<typeof MonthBulkForm>>('form')
async function close() {
  if ((await form.value?.mayClose()) !== false) emit('close')
}
</script>

<template>
  <BaseSheet
    :open="yearMonth !== null"
    :title="yearMonth ? MONTH_BULK.sheetTitle(yearMonth, written) : ''"
    @close="close"
  >
    <MonthBulkForm v-if="yearMonth" ref="form" :year-month="yearMonth" @saved="emit('close')" />
  </BaseSheet>
</template>

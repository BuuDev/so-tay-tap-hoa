<script setup lang="ts">
import { PhBookOpenText, PhFileXls, PhPrinter } from '@phosphor-icons/vue'
import { BaseButton, BaseCard } from '../../shared/components'
import { LEDGER_TEXTS } from './tax.texts'

defineProps<{ year: number }>()
const emit = defineEmits<{ print: []; exportExcel: [] }>()
</script>

<template>
  <BaseCard :title="LEDGER_TEXTS.title(year)">
    <template #icon><PhBookOpenText weight="duotone" aria-hidden="true" /></template>
    <p class="muted small">{{ LEDGER_TEXTS.hint }}</p>
    <BaseButton variant="primary" @click="emit('print')">
      <template #icon><PhPrinter weight="duotone" aria-hidden="true" /></template>
      {{ LEDGER_TEXTS.print }}
    </BaseButton>
    <BaseButton @click="emit('exportExcel')">
      <template #icon><PhFileXls weight="duotone" aria-hidden="true" /></template>
      {{ LEDGER_TEXTS.exportExcel }}
    </BaseButton>
  </BaseCard>
</template>

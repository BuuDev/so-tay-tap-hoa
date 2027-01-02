<script setup lang="ts">
import { PhCaretRight } from '@phosphor-icons/vue'
import { computed, useId } from 'vue'
import { formatVnd, notebookMatch } from '../../../domain/revenue'
import { BaseButton, StatusBadge } from '../../shared/components'
import type { YearMonthRow } from './useYearView'
import { MONTHS, YEAR } from './year.texts'

const props = defineProps<{ month: YearMonthRow }>()
const emit = defineEmits<{ open: []; copy: []; writeTotal: [] }>()

const match = computed(() => (props.month.gap === null ? null : notebookMatch(props.month.gap)))
const differs = computed(() => match.value !== null && match.value !== 'same')
const nothingWritten = computed(() => props.month.started && props.month.total === 0)

/** Read out for the button the head of the line is: where it leads, then what stands on it. */
const openName = computed(() => {
  const said = props.month.total > 0 ? formatVnd(props.month.total) : MONTHS.missing
  return `${MONTHS.open} ${props.month.month}: ${said}`
})
const partsId = useId()
/** Months still to come lead nowhere. */
const head = computed(() =>
  props.month.started
    ? {
        is: 'button',
        type: 'button',
        'aria-label': openName.value,
        'aria-describedby': props.month.total > 0 ? partsId : undefined,
        onClick: () => emit('open'),
      }
    : { is: 'div' },
)
</script>

<template>
  <li :class="['line', { 'unwritten-row': month.total === 0 }]">
    <component v-bind="head" :is="head.is" :class="['name', { pressable: month.started }]">
      <span class="top">
        <strong>{{ YEAR.month(month.month) }}</strong>
        <span v-if="month.total > 0" class="money">{{ formatVnd(month.total) }}</span>
        <StatusBadge v-else-if="month.started" class="unwritten" tone="warning">{{ MONTHS.missing }}</StatusBadge>
        <span v-else class="unwritten small muted">{{ MONTHS.ahead }}</span>
        <PhCaretRight v-if="month.started" class="caret" weight="bold" aria-hidden="true" />
      </span>
      <span v-if="month.total > 0" :id="partsId" class="small muted parts">
        <span class="part">
          <span class="word">{{ MONTHS.cash }}</span> {{ formatVnd(month.cash) }}<span class="word">,</span>
        </span>
        {{ ' ' }}
        <span class="part"
          ><span class="word">{{ MONTHS.transfer }}</span> {{ formatVnd(month.transfer) }}</span
        >
      </span>
    </component>
    <StatusBadge v-if="month.gap !== null" class="state" :tone="differs ? 'warning' : 'ok'">
      {{ MONTHS.againstNotebook(month.gap) }}
    </StatusBadge>
    <div v-if="nothingWritten || differs" class="actions">
      <BaseButton size="sm" variant="soft" @click="emit('copy')">{{ MONTHS.copy }}</BaseButton>
      <BaseButton v-if="nothingWritten" size="sm" @click="emit('writeTotal')">{{ MONTHS.writeTotal }}</BaseButton>
    </div>
  </li>
</template>

<style scoped src="./monthTableRow.css"></style>

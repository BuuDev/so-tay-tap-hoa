<script setup lang="ts">
import { PhCaretRight } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatVnd, notebookMatch } from '../../../domain/revenue'
import { BaseButton, StatusBadge } from '../../shared/components'
import type { YearMonthRow } from './useYearView'
import { MONTHS, YEAR } from './year.texts'

const props = defineProps<{ month: YearMonthRow }>()
const emit = defineEmits<{ open: []; copy: []; writeTotal: [] }>()

const match = computed(() => (props.month.gap === null ? null : notebookMatch(props.month.gap)))
const differs = computed(() => match.value !== null && match.value !== 'same')
</script>

<template>
  <li :class="['line', { 'unwritten-row': month.total === 0 }]">
    <div class="name">
      <strong>{{ YEAR.month(month.month) }}</strong>
      <span v-if="month.total > 0" class="money">{{ formatVnd(month.total) }}</span>
    </div>
    <div class="grow detail">
      <div v-if="month.total > 0" class="small muted parts">
        <span class="part">
          <span class="word">{{ MONTHS.cash }}</span> {{ formatVnd(month.cash) }}<span class="word">,</span>
        </span>
        <span class="part"
          ><span class="word">{{ MONTHS.transfer }}</span> {{ formatVnd(month.transfer) }}</span
        >
      </div>
      <div class="state">
        <StatusBadge v-if="month.gap !== null" :tone="differs ? 'warning' : 'ok'">
          {{ MONTHS.againstNotebook(month.gap) }}
        </StatusBadge>
        <StatusBadge v-else-if="month.total === 0 && month.started" tone="warning">{{ MONTHS.missing }}</StatusBadge>
        <span v-else-if="month.total === 0" class="small muted">{{ MONTHS.ahead }}</span>
      </div>
    </div>
    <div v-if="month.started" :class="['actions', { several: month.total === 0 || differs }]">
      <template v-if="month.total === 0">
        <BaseButton size="sm" variant="soft" @click="emit('copy')">{{ MONTHS.copy }}</BaseButton>
        <BaseButton size="sm" @click="emit('writeTotal')">{{ MONTHS.writeTotal }}</BaseButton>
      </template>
      <BaseButton v-else-if="differs" size="sm" variant="soft" @click="emit('copy')">{{ MONTHS.copy }}</BaseButton>
      <BaseButton size="sm" :aria-label="`${MONTHS.open} ${month.month}`" @click="emit('open')">
        {{ MONTHS.open }}
        <PhCaretRight weight="bold" />
      </BaseButton>
    </div>
  </li>
</template>

<style scoped src="./monthTableRow.css"></style>

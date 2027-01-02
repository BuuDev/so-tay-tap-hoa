<script setup lang="ts">
import { PhCheckCircle, PhEquals, PhWarning } from '@phosphor-icons/vue'
import { formatVnd, type Totals } from '../../../../domain/revenue'
import { BaseCard, BaseField, MoneyText, NoticeBar, StatRow } from '../../../shared/components'
import { METHODS } from '../../shared/methods'
import { CHECK, TABLE } from './notebook.texts'
import { useNotebookCheck } from './useNotebookCheck'

const props = defineProps<{
  yearMonth: string
  month: number
  totals: Totals
  /** How far the book is from the notebook's own total; null while none was typed in. */
  gap: number | null
}>()
const { text, unit, inFull, unreadable, type, leave } = useNotebookCheck(props)
const boxOf = (event: Event) => event.target as HTMLInputElement
</script>

<template>
  <BaseCard :title="CHECK.title">
    <template #icon><PhEquals weight="duotone" /></template>
    <div class="methods">
      <StatRow
        v-for="method in METHODS"
        :key="method.value"
        :label="method.label"
        :value="formatVnd(totals[method.value])"
        :tone="method.tone"
      />
    </div>
    <BaseField
      id="nb-total"
      v-slot="{ control }"
      :label="CHECK.label(month)"
      :hint="CHECK.hint(unit)"
      :error="unreadable ? TABLE.unreadable : undefined"
    >
      <input
        v-bind="control"
        :value="text"
        :class="['box', { bad: unreadable }]"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        @input="type(boxOf($event))"
        @blur="leave"
        @keydown.enter="boxOf($event).blur()"
      />
      <p v-if="inFull" class="in-full" aria-live="polite">{{ inFull }}</p>
    </BaseField>
    <NoticeBar v-if="gap === 0" tone="ok">
      <template #icon><PhCheckCircle weight="duotone" /></template>
      <strong>{{ CHECK.matches }}</strong> <MoneyText :text="CHECK.matchesMore(totals.total)" />
    </NoticeBar>
    <NoticeBar v-else-if="gap !== null" tone="warning" :title="CHECK.differs(gap)">
      <template #icon><PhWarning weight="duotone" /></template>
      <MoneyText :text="CHECK.differsMore(totals.total, gap)" />
    </NoticeBar>
  </BaseCard>
</template>

<style scoped src="./notebookCell.css"></style>
<style scoped>
/* A figure under its label has to stay nearer to it than to the label that follows. */
.methods {
  display: grid;
  gap: var(--space-3);
}
.box {
  text-align: left;
  font-weight: 500;
}
.in-full {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--primary-dark);
}
</style>

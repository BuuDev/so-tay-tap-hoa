<script setup lang="ts">
import { PhMoonStars } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatNumber, formatVnd, type NotebookRow, type PaymentMethod } from '../../../../domain/revenue'
import { METHODS } from '../../shared/methods'
import { NOTEBOOK, TABLE } from './notebook.texts'
import NotebookCell from './NotebookCell.vue'
import { boxId, type NotebookBoxes } from './useNotebookBoxes'

const props = defineProps<{ row: NotebookRow; index: number; boxes: NotebookBoxes }>()
const emit = defineEmits<{ markOff: [off: boolean] }>()

const typedSum = computed(() => props.boxes.typedSum(props.row))

/** The figures a box holds, or its amount in full; the sum being typed is shown on its own line instead. */
function below(method: PaymentMethod): string {
  const { amount, parts } = props.row[method]
  if (amount === 0 || (typedSum.value && props.boxes.isLast(props.row, method))) return ''
  return parts.length > 1 ? parts.map(formatNumber).join(' + ') : formatVnd(amount)
}
</script>

<template>
  <div :class="['line', { sunday: row.weekday === 6 }]" role="row">
    <div class="date" role="cell">
      <div class="name">
        <strong>{{ row.day }}</strong>
        <span>{{ NOTEBOOK.weekdays[row.weekday] }}</span>
      </div>
      <button
        type="button"
        class="off-btn"
        :aria-pressed="row.off"
        :disabled="row.total > 0"
        :aria-label="row.off ? TABLE.unmarkOffDay(row.day) : TABLE.markOffDay(row.day)"
        tabindex="-1"
        @click="emit('markOff', !row.off)"
      >
        {{ row.off ? TABLE.unmarkOff : TABLE.markOff }}
      </button>
    </div>
    <div v-if="row.off" class="closed" role="cell"><PhMoonStars weight="duotone" /> {{ TABLE.off }}</div>
    <template v-else>
      <NotebookCell
        v-for="method in METHODS"
        :id="boxId(method.value, index)"
        :key="method.value"
        :day="row.day"
        :method="method"
        :text="boxes.textOf(row, method.value)"
        :unreadable="boxes.isUnreadable(row, method.value)"
        :last="boxes.isLast(row, method.value)"
        :below="below(method.value)"
        @focused="boxes.focus(row, method.value, $event)"
        @typed="boxes.type(row, method.value, $event)"
        @left="boxes.leave(row, method.value)"
        @pressed="boxes.press($event, index, method.value)"
        @add-figure="boxes.addFigure(row, method.value, $event)"
      />
    </template>
    <div :class="['sum money', { repeated: row.cash.amount === 0 || row.transfer.amount === 0 }]" role="cell">
      <template v-if="row.total > 0">{{ formatVnd(row.total) }}</template>
    </div>
    <!-- Across both columns: one is too narrow for a whole sum in large type. -->
    <div v-if="typedSum" class="typed" role="cell">
      {{ typedSum.figures }} <span class="typed-total">= {{ typedSum.total }}</span>
    </div>
  </div>
</template>

<style scoped src="./notebookRow.css"></style>

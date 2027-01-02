<script setup lang="ts">
import { computed, nextTick, useTemplateRef } from 'vue'
import { formatNumber, parseAmount } from '../../../domain/revenue'
import { readVnd } from '../../../domain/shared/words'
import { BaseField } from '../../shared/components'
import { AMOUNT } from './entry.texts'
import QuickAmounts from './QuickAmounts.vue'

const props = defineProps<{ modelValue: number; label: string; id: string; quick?: boolean; error?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

/** Nothing a small shop sells in one go is larger; it also keeps every sum exact. */
const MAX = 999_999_999_999

const text = computed(() => (props.modelValue > 0 ? formatNumber(props.modelValue) : ''))
const words = computed(() => (props.modelValue > 0 ? readVnd(props.modelValue) : ''))

function set(value: number) {
  emit('update:modelValue', value > MAX ? props.modelValue : value)
}

function onInput(event: Event) {
  const input = event.target as HTMLInputElement
  set(parseAmount(input.value))
  // Keeps the box in step when the value was refused or reformatted.
  queueMicrotask(() => (input.value = text.value))
}

const field = useTemplateRef<HTMLElement>('field')
const box = useTemplateRef<HTMLInputElement>('box')
/** Puts the cursor in the box, and the whole of it with its label and error in view. */
async function focus() {
  // At once: an iPhone brings its keyboard up only within the press itself.
  box.value?.focus({ preventScroll: true })
  await nextTick()
  field.value?.scrollIntoView({ block: 'nearest' })
}
defineExpose({ focus })
</script>

<template>
  <div class="amount">
    <div ref="field" class="amount-field">
      <BaseField :id="id" v-slot="{ control }" :label="label" :error="error">
        <div :class="['amount-box', { bad: error }]">
          <div class="amount-line" :style="{ '--letters': Math.max(text.length, 1) }">
            <input
              v-bind="control"
              ref="box"
              :value="text"
              class="amount-input"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="0"
              @input="onInput"
            />
            <span class="amount-unit">{{ AMOUNT.unit }}</span>
          </div>
        </div>
      </BaseField>
    </div>
    <p v-if="!error" class="amount-words" aria-live="polite">{{ words || AMOUNT.empty }}</p>
    <QuickAmounts v-if="quick" :model-value="modelValue" @update:model-value="set" />
  </div>
</template>

<style scoped>
/* Not one more grid: Safari's time for a page doubles and more with each grid inside another. */
.amount {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
/* Clear of what stays in view above it, be it the bar or the two-line head of a sheet, and of the tabs below. */
.amount-field {
  scroll-margin-block: 6.2rem calc(var(--tabbar-h) + env(safe-area-inset-bottom) + var(--gap-tap));
}
.amount-box {
  /*
   * The width left for the figure on a phone: the screen without the edges of page, card and box (70px and 1.4rem)
   * and the unit (2.9rem). Not a container query: in the nested grids of a page Safari takes a second over it.
   */
  --room: calc(100vw - 70px - 4.3rem);
  padding: 0 0.7rem;
  border: 2px solid var(--primary);
  border-radius: var(--radius-control);
  background: var(--surface);
}
.amount-box.bad {
  border-color: var(--danger);
  background: var(--danger-soft);
}
.amount-box:focus-within {
  box-shadow: 0 0 0 4px var(--primary-soft);
}
/* One height whatever the size of the figure, or the buttons below would move while typing. */
.amount-line {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  height: max(var(--tap), 2.9rem);
}
.amount-input {
  /* As tall as the box, so a press anywhere in it puts the cursor there. */
  flex: 1;
  align-self: stretch;
  min-width: 0;
  width: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: none;
  /* As large as the whole figure can be, 0.62em being the width of a letter. Under 16px an iPhone would zoom in. */
  font-size: clamp(16px, var(--room) / (var(--letters) * 0.62), var(--text-amount));
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--primary-dark);
}
.amount-input::placeholder {
  color: var(--placeholder);
}
/* Never larger than the figure it follows. */
.amount-unit {
  flex: none;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--muted);
}
.amount-words {
  min-height: 1.5em;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--primary-dark);
}
/* Beside the menu at the side, in one of two columns. */
@media (min-width: 900px) and (min-height: 501px) {
  .amount-box {
    --room: calc(50vw - 6px - 16.5rem);
  }
}
</style>

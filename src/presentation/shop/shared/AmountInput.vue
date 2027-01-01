<script setup lang="ts">
import { PhBackspace } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatNumber, parseAmount } from '../../../domain/revenue'
import { readVnd } from '../../../domain/shared/words'
import { AMOUNT } from './entry.texts'

const props = defineProps<{ modelValue: number; label: string; id: string; quick?: boolean }>()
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
</script>

<template>
  <div class="amount">
    <label class="amount-label" :for="id">{{ label }}</label>
    <div class="amount-box">
      <input
        :id="id"
        :value="text"
        :class="['amount-input', { millions: text.length > 8, long: text.length > 10 }]"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        placeholder="0"
        @input="onInput"
      />
      <span class="amount-unit">{{ AMOUNT.unit }}</span>
    </div>
    <p class="amount-words" aria-live="polite">{{ words || AMOUNT.empty }}</p>
    <div v-if="quick" class="chips">
      <button
        v-for="step in AMOUNT.quick"
        :key="step.amount"
        type="button"
        class="chip"
        @click="set(modelValue + step.amount)"
      >
        {{ step.label }}
      </button>
      <button type="button" class="chip wide" :disabled="modelValue === 0" @click="set(modelValue * 1000)">
        {{ AMOUNT.addZeros }}
      </button>
      <button type="button" class="chip wide clear" :disabled="modelValue === 0" @click="set(0)">
        <PhBackspace weight="duotone" />
        {{ AMOUNT.clear }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.amount {
  display: grid;
  gap: 0.45rem;
}
.amount-label {
  font-weight: 600;
}
.amount-box {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0 0.9rem;
  border: 2px solid var(--primary);
  border-radius: var(--radius-control);
  background: var(--surface);
}
.amount-box:focus-within {
  box-shadow: 0 0 0 4px var(--primary-soft);
}
.amount-input {
  /* The height is the input's own, so a press anywhere in it puts the cursor there. */
  flex: 1;
  min-width: 0;
  min-height: var(--tap);
  width: 100%;
  padding: 0.5rem 0;
  border: 0;
  outline: 0;
  background: none;
  font-size: clamp(1.5rem, 8vw, 2rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--primary-dark);
}
/* In the largest type a figure in the millions would lose its last digit at the edge of the box. */
@media (max-width: 620px) {
  :root[data-scale='xlarge'] .amount-input.millions {
    font-size: 6.4vw;
  }
}
/* A hundred million and up would not fit on a phone in the usual size. */
.amount-input.long {
  font-size: max(16px, min(1.35rem, 5vw));
}
@media (max-width: 620px) {
  :root[data-scale='xlarge'] .amount-input.long {
    font-size: max(16px, 4.4vw);
  }
}
.amount-input::placeholder {
  color: var(--placeholder);
}
.amount-unit {
  font-weight: 600;
  color: var(--muted);
}
.amount-words {
  min-height: 1.5em;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--primary-dark);
}
/* Three to a line, then two: in the largest type a label wraps inside its button instead of taking a line alone. */
.chips {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--space-2);
}
.chip {
  grid-column: span 2;
  min-height: max(var(--tap), 2.7rem);
  padding: 0.2rem 0.3rem;
  border: var(--border-thick) solid var(--accent-soft);
  border-radius: var(--radius-pill);
  background: var(--accent-soft);
  color: var(--accent-ink);
  font-weight: 600;
  font-size: var(--text-sm);
  line-height: 1.15;
}
.chip.wide {
  grid-column: span 3;
}
.chip:disabled {
  opacity: 0.45;
}
.chip.clear {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  border-color: var(--field-border);
  background: var(--surface);
  color: var(--ink);
}
.chip.clear svg {
  width: 1.3rem;
  height: 1.3rem;
}
</style>

<script setup lang="ts">
import { PhBackspace } from '@phosphor-icons/vue'
import { AMOUNT } from './entry.texts'

const props = defineProps<{ modelValue: number }>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()
const set = (value: number) => emit('update:modelValue', value)

/** "+ 100 nghìn" as the number and the word after it, so all three buttons break at the same place or not at all. */
const STEPS = AMOUNT.quick.map(({ amount, label }) => {
  const at = label.lastIndexOf(' ')
  return { amount, number: label.slice(0, at), word: label.slice(at + 1) }
})
</script>

<template>
  <div class="chips">
    <button
      v-for="step in STEPS"
      :key="step.amount"
      type="button"
      class="chip pressable"
      @click="set(props.modelValue + step.amount)"
    >
      <span>{{ step.number }}</span> <span>{{ step.word }}</span>
    </button>
    <button
      type="button"
      class="chip wide pressable"
      :disabled="modelValue === 0"
      @click="set(props.modelValue * 1000)"
    >
      {{ AMOUNT.addZeros }}
    </button>
    <button type="button" class="chip wide clear pressable" :disabled="modelValue === 0" @click="set(0)">
      <PhBackspace weight="duotone" />
      {{ AMOUNT.clear }}
    </button>
  </div>
</template>

<style scoped>
/* Three to a line, then two. */
.chips {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--gap-tap);
}
.chip {
  grid-column: span 2;
  min-height: max(var(--tap), 2.5rem);
  padding: 0.1rem 0.2rem;
  border: var(--border-thick) solid var(--accent-soft);
  border-radius: var(--radius-control);
  background: var(--accent-soft);
  color: var(--accent-ink);
  font-weight: 600;
  font-size: var(--text-sm);
  line-height: 1.15;
}
.chip > span {
  white-space: nowrap;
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
/* Without room for the longest label on one line, the word goes under the number in all three. */
@media (max-width: 380px) {
  .chip > span {
    display: block;
  }
}
@media (max-width: 440px) {
  :root:not([data-scale='normal']) .chip > span {
    display: block;
  }
}
@media (max-width: 500px) {
  :root[data-scale='xlarge'] .chip > span {
    display: block;
  }
}
</style>

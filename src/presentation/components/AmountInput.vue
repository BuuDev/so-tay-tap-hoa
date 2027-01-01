<script setup lang="ts">
import { PhBackspace } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatNumber, parseAmount } from '../../domain/revenue'
import { readVnd } from '../../domain/shared/words'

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
    <label class="field" :for="id">{{ label }}</label>
    <div class="amount-box">
      <input
        :id="id"
        :value="text"
        class="amount-input"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        placeholder="0"
        @input="onInput"
      />
      <span class="amount-unit">đồng</span>
    </div>
    <p class="amount-words" aria-live="polite">{{ words || 'Bấm vào ô trên để gõ số tiền' }}</p>
    <div v-if="quick" class="chips">
      <button type="button" class="chip" :disabled="modelValue === 0" @click="set(modelValue * 1000)">
        Thêm 3 số 0
      </button>
      <button type="button" class="chip" @click="set(modelValue + 100_000)">+ 100 nghìn</button>
      <button type="button" class="chip" @click="set(modelValue + 500_000)">+ 500 nghìn</button>
      <button type="button" class="chip" @click="set(modelValue + 1_000_000)">+ 1 triệu</button>
      <button type="button" class="chip clear" :disabled="modelValue === 0" @click="set(0)">
        <PhBackspace weight="duotone" />
        Xoá số
      </button>
    </div>
  </div>
</template>

<style scoped>
.amount {
  display: grid;
  gap: 0.45rem;
}
.amount-box {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.5rem 0.9rem;
  border: 2px solid var(--primary);
  border-radius: 16px;
  background: var(--surface);
}
.amount-box:focus-within {
  box-shadow: 0 0 0 4px var(--primary-soft);
}
.amount-input {
  flex: 1;
  min-width: 0;
  width: 100%;
  border: 0;
  outline: 0;
  background: none;
  font-size: clamp(1.5rem, 8vw, 2rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--primary-dark);
}
.amount-input::placeholder {
  color: #b9c2bc;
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
.chip:disabled {
  opacity: 0.45;
}
.chip.clear {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-color: var(--line);
  background: var(--surface);
  color: var(--ink);
}
.chip.clear svg {
  width: 1.3rem;
  height: 1.3rem;
}
</style>

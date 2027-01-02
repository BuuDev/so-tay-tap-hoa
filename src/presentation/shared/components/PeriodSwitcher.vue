<script setup lang="ts">
import { PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue'

defineProps<{
  /** The month or year on screen. */
  label: string
  prevLabel: string
  nextLabel: string
  prevDisabled?: boolean
  nextDisabled?: boolean
}>()
const emit = defineEmits<{ prev: []; next: [] }>()
</script>

<template>
  <div class="base-switcher">
    <button type="button" class="step pressable" :aria-label="prevLabel" :disabled="prevDisabled" @click="emit('prev')">
      <PhCaretLeft weight="bold" aria-hidden="true" />
    </button>
    <strong class="label" aria-live="polite">{{ label }}</strong>
    <button type="button" class="step pressable" :aria-label="nextLabel" :disabled="nextDisabled" @click="emit('next')">
      <PhCaretRight weight="bold" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
/* Takes the text colour around it, so it reads on the page as well as on the green bar at the top. */
.base-switcher {
  display: flex;
  align-items: center;
  gap: var(--space-2, 0.35rem);
  color: inherit;
}
.label {
  flex: 1;
  min-width: 0;
  font-size: min(var(--text-lg, 1.1rem), 5.6vw);
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  text-align: center;
  text-wrap: balance;
}
.step {
  display: grid;
  flex: none;
  place-items: center;
  width: max(var(--tap, 44px), var(--control-h-sm, 2.6rem));
  height: max(var(--tap, 44px), var(--control-h-sm, 2.6rem));
  padding: 0;
  border: var(--border-thin, 1px) solid currentColor;
  border-radius: var(--radius-control, 12px);
  background: none;
  color: inherit;
}
.step svg {
  width: 1.4rem;
  height: 1.4rem;
}
.step:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
/* The usual orange ring all but vanishes on green. */
.step:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 2px;
}
</style>

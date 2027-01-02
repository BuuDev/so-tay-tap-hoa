<script lang="ts">
export interface SelectOption<T extends string | number> {
  value: T
  label: string
}
</script>

<script setup lang="ts" generic="T extends string | number">
import { PhCaretDown } from '@phosphor-icons/vue'

// What BaseField ties to the box, and anything else a <select> takes, goes to the <select>.
defineOptions({ inheritAttrs: false })
defineProps<{ options: readonly SelectOption<T>[] }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="base-select">
    <select v-model="model" class="list" v-bind="$attrs">
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <PhCaretDown class="caret" weight="bold" aria-hidden="true" />
  </div>
</template>

<style scoped>
.base-select {
  position: relative;
}
/* Safari keeps its own low box, whatever height is asked for, until its look is taken off. */
.list {
  width: 100%;
  min-height: max(var(--tap, 44px), var(--control-h, 3rem));
  padding: var(--space-3, 0.5rem) 2.6rem var(--space-3, 0.5rem) var(--space-4, 0.7rem);
  border: var(--border-thick, 2px) solid var(--field-border, #8a806b);
  border-radius: var(--radius-control, 12px);
  appearance: none;
  background: var(--surface);
  color: var(--ink);
  font-weight: 500;
}
.list:focus {
  outline: var(--border-thick, 2px) solid var(--primary);
  outline-offset: 0;
  border-color: var(--primary);
}
.list[aria-invalid='true'] {
  border-color: var(--danger);
  background: var(--danger-soft);
}
.list:disabled {
  background: var(--surface-2);
  color: var(--muted);
}
.caret {
  position: absolute;
  top: 50%;
  right: var(--space-4, 0.7rem);
  width: 1.2em;
  height: 1.2em;
  color: var(--muted);
  pointer-events: none;
  transform: translateY(-50%);
}
</style>

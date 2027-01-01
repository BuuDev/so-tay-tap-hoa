<script lang="ts">
import type { Component } from 'vue'

export interface SegmentOption<T extends string | number> {
  value: T
  label: string
  icon?: Component
  /** The colour when chosen; green when left out. */
  tone?: 'primary' | 'info'
}
</script>

<script setup lang="ts" generic="T extends string | number">
defineProps<{
  modelValue: T
  options: readonly SegmentOption<T>[]
  /** What is being chosen, for a screen reader. Not needed inside a BaseField with `group`. */
  label?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: T] }>()
</script>

<template>
  <div class="bar" :role="label ? 'group' : undefined" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :class="['choice', option.tone ?? 'primary']"
      :aria-pressed="option.value === modelValue"
      @click="emit('update:modelValue', option.value)"
    >
      <component :is="option.icon" v-if="option.icon" weight="duotone" aria-hidden="true" />
      <span>{{ option.label }}</span>
    </button>
  </div>
</template>

<style scoped>
/* Shares the width by how long each label is, so the longest one wraps last. */
.bar {
  display: flex;
  gap: var(--space-1, 0.2rem);
  padding: var(--space-1, 0.2rem);
  border: var(--border-thin, 1px) solid var(--field-border, #8a806b);
  border-radius: var(--radius-control, 14px);
  background: var(--surface-2);
}
.choice {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  gap: var(--space-2, 0.35rem);
  min-height: max(var(--tap, 44px), var(--control-h-sm, 2.6rem));
  padding: var(--space-1, 0.2rem) var(--space-2, 0.35rem);
  border: var(--border-thick, 2px) solid transparent;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--ink);
  font-size: var(--text-md, 0.95rem);
  font-weight: 600;
  line-height: 1.2;
}
.choice svg {
  flex: none;
  width: 1.4em;
  height: 1.4em;
}
.choice:focus-visible {
  outline: var(--focus-ring, 3px solid var(--accent));
  outline-offset: 1px;
}
/* The edge, not only the colour, tells which one is chosen. */
.choice[aria-pressed='true'] {
  border-color: var(--primary);
  background: var(--surface);
  color: var(--primary-dark);
}
.choice.info[aria-pressed='true'] {
  border-color: var(--transfer);
  color: var(--transfer);
}
/* On a phone the icons would break the labels into two lines. */
@media (max-width: 620px) {
  .choice svg {
    display: none;
  }
}
</style>

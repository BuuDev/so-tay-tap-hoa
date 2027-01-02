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
import { computed } from 'vue'

const props = defineProps<{
  modelValue: T
  options: readonly SegmentOption<T>[]
  /** What is being chosen, for a screen reader. Not needed inside a BaseField with `group`. */
  label?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: T] }>()

/** How much there is to put on one line; the type is sized by it. */
const measure = computed(() => ({
  '--letters': props.options.reduce((sum, option) => sum + option.label.length, 0),
  '--choices': props.options.length,
}))
</script>

<template>
  <div class="bar" :role="label ? 'group' : undefined" :aria-label="label" :style="measure">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :class="['choice pressable', option.tone ?? 'primary']"
      :aria-pressed="option.value === modelValue"
      @click="emit('update:modelValue', option.value)"
    >
      <component :is="option.icon" v-if="option.icon" weight="duotone" aria-hidden="true" />
      <span>{{ option.label }}</span>
    </button>
  </div>
</template>

<style scoped>
/* Shares the width by how long each label is. */
.bar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1, 0.2rem);
  padding: 2px;
  border: var(--border-thin, 1px) solid var(--field-border, #8a806b);
  border-radius: var(--radius-control, 12px);
  background: var(--surface-2);
}
.choice {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  gap: var(--space-2, 0.35rem);
  min-height: max(var(--tap, 44px), 2.4rem);
  padding: var(--space-1, 0.2rem) 2px;
  border: var(--border-thick, 2px) solid transparent;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--ink);
  /*
   * A label never breaks: the type gives way until all stand side by side, 0.58em being the width of a letter and
   * 20px what stands around the words of a choice, and 80px what a card on a phone leaves beside this control. (Not
   * a container query: inside the nested grids of a page Safari then takes seconds to lay it out.)
   * Below the smallest type on the phone they would rather go one under the other.
   */
  font-size: clamp(
    var(--text-tab, 0.72rem),
    (100vw - 80px - var(--choices) * 20px) / (var(--letters) * 0.58),
    var(--text-md, 0.95rem)
  );
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  transition:
    color var(--dur-choose) var(--ease-out),
    background-color var(--dur-choose) var(--ease-out),
    border-color var(--dur-choose) var(--ease-out),
    transform var(--dur-fast) var(--ease-out),
    opacity var(--dur-fast) var(--ease-out);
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

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    /** Already written the way it should read, unit included. */
    value: string
    tone?: 'plain' | 'primary' | 'info'
    /** The one figure the card is about. */
    large?: boolean
  }>(),
  { tone: 'plain' },
)
</script>

<template>
  <div :class="['base-stat', tone, { large, 'with-icon': $slots.icon }]">
    <span class="label">
      <slot name="icon" />
      <slot name="label">{{ label }}</slot>
    </span>
    <strong class="value">{{ value }}</strong>
  </div>
</template>

<style scoped>
/*
 * Too long for one line, the figure goes under its label whole, still at the right, and close to it: with several
 * rows, give the box around them a gap, or the figure reads as if it belonged to the next label.
 */
.base-stat {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 var(--space-4, 0.7rem);
}
/* The icon makes the label taller than its words, and they would no longer stand level with the figure. */
.with-icon {
  align-items: center;
}
.label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2, 0.35rem);
  color: var(--muted);
}
.label :deep(svg) {
  flex: none;
  width: 1.2em;
  height: 1.2em;
}
.value {
  margin-left: auto;
  font-variant-numeric: tabular-nums;
  text-align: right;
  overflow-wrap: anywhere;
}
.primary .value {
  color: var(--primary);
}
.info .value {
  color: var(--transfer);
}
.large .value {
  font-size: var(--text-money, clamp(1.3rem, 7.4vw, 1.9rem));
  line-height: 1.15;
  color: var(--primary-dark);
}
</style>

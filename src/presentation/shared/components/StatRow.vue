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
 * The figure stays whole at the right of its label, and it is the label that wraps: rows one under another then
 * all look alike, whatever their amounts. Only the large figure of a card may go under its label.
 */
.base-stat {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 var(--space-4, 0.7rem);
}
/* The icon makes the label taller than its words, and they would no longer stand level with the figure. */
.with-icon {
  align-items: center;
}
.large {
  flex-wrap: wrap;
}
.label {
  display: inline-flex;
  flex: 0 1 auto;
  align-items: center;
  min-width: min-content;
  gap: var(--space-2, 0.35rem);
  line-height: 1.3;
  color: var(--muted);
}
.label :deep(svg) {
  flex: none;
  width: 1.2em;
  height: 1.2em;
}
.value {
  margin-left: auto;
  font-size: min(1em, 6vw);
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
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

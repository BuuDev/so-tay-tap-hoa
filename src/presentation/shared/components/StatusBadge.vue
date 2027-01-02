<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'plain' | 'ok' | 'info' | 'warning'
    /** Keeps the words on one line, where the column around it can give way. */
    nowrap?: boolean
  }>(),
  { tone: 'plain' },
)
</script>

<template>
  <span :class="['base-badge', tone, { nowrap }]">
    <slot name="icon" />
    <slot />
  </span>
</template>

<style scoped>
.base-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2, 0.35rem);
  padding: var(--space-1, 0.2rem) var(--space-4, 0.7rem);
  border-radius: var(--radius-badge, 0.8rem);
  background: var(--surface-2);
  color: var(--ink);
  font-size: var(--text-sm, 0.88rem);
  font-weight: 600;
  line-height: 1.3;
}
.base-badge :deep(svg) {
  flex: none;
  width: 1.2em;
  height: 1.2em;
}
.nowrap {
  white-space: nowrap;
}
.ok {
  background: var(--primary-soft);
  color: var(--primary-dark);
}
.info {
  background: var(--transfer-soft);
  color: var(--transfer);
}
.warning {
  background: var(--warn-soft);
  color: var(--warn);
}
</style>

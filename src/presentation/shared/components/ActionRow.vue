<script setup lang="ts">
defineProps<{
  /** The main one does away with something: under the others when they stack, so no finger lands on it first. */
  mainLast?: boolean
}>()
</script>

<template>
  <div :class="['row wrap base-actions', { 'main-last': mainLast }]"><slot /></div>
</template>

<style scoped>
/*
 * The buttons that end a form or a question; the main one is written last. Side by side it stands at the right;
 * without room for that they go one under the other, the main one on top, so no label breaks in two. Only a label
 * longer than the whole line still wraps.
 */
.base-actions.wrap {
  flex-wrap: wrap-reverse;
  gap: max(var(--gap-tap, 12px), var(--space-4, 0.7rem));
}
.base-actions.main-last {
  flex-wrap: wrap;
}
.base-actions > :deep(*) {
  flex: 1 1 auto;
  min-width: fit-content;
}
</style>

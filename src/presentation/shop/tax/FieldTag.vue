<script setup lang="ts">
import { ACTION_LABEL, type FieldAction } from '../../../domain/tax'

defineProps<{ action: FieldAction }>()
</script>

<template>
  <span :class="['tag', action]">{{ ACTION_LABEL[action] }}</span>
</template>

<style scoped>
.tag {
  display: inline-block;
  padding: 0.1rem 0.6rem;
  border: var(--border-thin) solid transparent;
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: 700;
  white-space: nowrap;
}
.type {
  background: var(--primary);
  color: var(--on-solid);
}
.choose {
  background: var(--transfer-soft);
  color: var(--transfer);
}
.auto {
  background: var(--surface-2);
  color: var(--muted);
}
.skip {
  border: var(--border-thin) dashed var(--line-dashed);
  background: var(--surface);
  color: var(--muted);
}
</style>

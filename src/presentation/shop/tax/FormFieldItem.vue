<script setup lang="ts">
import type { FormField, GuideValue } from '../../../domain/tax'
import CopyValue from './CopyValue.vue'
import FieldTag from './FieldTag.vue'

defineProps<{ field: FormField }>()
const emit = defineEmits<{ copy: [value: GuideValue] }>()
</script>

<template>
  <li :class="['field-item', field.action]">
    <div class="head">
      <span class="code">{{ field.code }}</span>
      <FieldTag :action="field.action" />
    </div>
    <strong>{{ field.name }}</strong>
    <p class="small">{{ field.what }}</p>
    <CopyValue v-if="field.value" :value="field.value" @copy="(value) => emit('copy', value)" />
  </li>
</template>

<style scoped>
.field-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  border-left: 5px solid var(--line);
  border-radius: var(--radius-sm);
}
/* Only the boxes with something to do in them stand out. */
.field-item.type {
  border-left-color: var(--primary);
  background: var(--primary-soft);
}
.field-item.choose {
  border-left-color: var(--transfer);
  background: var(--bg);
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-1) var(--space-3);
}
.code {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
}
@media (max-width: 620px) {
  .field-item {
    padding-inline: 0.5rem;
  }
  /* Nothing to do in these: no frame, and the words have the whole width. */
  .field-item.auto,
  .field-item.skip {
    padding-inline: 0;
    border-left: 0;
  }
}
</style>

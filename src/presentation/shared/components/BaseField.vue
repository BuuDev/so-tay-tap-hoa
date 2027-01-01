<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{
  label: string
  /** Set it when something outside needs to find the box; otherwise one is made up. */
  id?: string
  hint?: string
  error?: string
  /** What is inside is several buttons, not one box: they are named together as a group. */
  group?: boolean
}>()

defineSlots<{
  /** Put `v-bind="control"` on the box: it ties the label, hint and error to it. Not needed for a group. */
  default(scope: {
    control: { id: string; 'aria-describedby': string | undefined; 'aria-invalid': 'true' | undefined }
  }): unknown
  /** Replaces the label's text, for one with more than plain words in it. */
  label?(): unknown
}>()

const madeUp = useId()
const id = computed(() => props.id ?? madeUp)
const describedBy = computed(() => {
  const ids = [props.hint && `${id.value}-hint`, props.error && `${id.value}-error`].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
})
const control = computed(() => ({
  id: id.value,
  'aria-describedby': describedBy.value,
  'aria-invalid': props.error ? ('true' as const) : undefined,
}))
</script>

<template>
  <div
    class="base-field"
    :role="group ? 'group' : undefined"
    :aria-labelledby="group ? `${id}-label` : undefined"
    :aria-describedby="group ? describedBy : undefined"
  >
    <component :is="group ? 'span' : 'label'" :id="`${id}-label`" class="label" :for="group ? undefined : id">
      <slot name="label">{{ label }}</slot>
    </component>
    <slot :control="control" />
    <p v-if="hint" :id="`${id}-hint`" class="hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.base-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-2, 0.35rem);
  align-content: start;
}
.label {
  font-weight: 600;
}
.hint,
.error {
  margin: 0;
  font-size: var(--text-sm, 0.88rem);
}
.hint {
  color: var(--muted);
}
.error {
  font-weight: 600;
  color: var(--danger);
}
</style>

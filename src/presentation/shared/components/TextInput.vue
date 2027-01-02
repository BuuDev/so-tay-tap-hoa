<script setup lang="ts">
import { useTemplateRef } from 'vue'

// Everything else a box can take (maxlength, inputmode, autocomplete, placeholder...) is passed straight on.
withDefaults(defineProps<{ type?: 'text' | 'tel' | 'email' | 'password' }>(), { type: 'text' })
const model = defineModel<string>({ required: true })

const el = useTemplateRef<HTMLInputElement>('el')
defineExpose({ focus: () => el.value?.focus() })
</script>

<template>
  <input ref="el" v-model="model" class="base-input" :type="type" />
</template>

<style scoped>
.base-input {
  width: 100%;
  min-height: max(var(--tap, 44px), var(--control-h, 3rem));
  padding: var(--space-3, 0.5rem) var(--space-4, 0.7rem);
  border: var(--border-thick, 2px) solid var(--field-border, #8a806b);
  border-radius: var(--radius-control, 12px);
  background: var(--surface);
  color: var(--ink);
  font-weight: 500;
}
.base-input:focus {
  outline: var(--border-thick, 2px) solid var(--primary);
  outline-offset: 0;
  border-color: var(--primary);
}
.base-input[aria-invalid='true'] {
  border-color: var(--danger);
  background: var(--danger-soft);
}
.base-input:disabled {
  background: var(--surface-2);
  color: var(--muted);
}
</style>

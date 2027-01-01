<script setup lang="ts">
import { PhX } from '@phosphor-icons/vue'
import BaseButton from './BaseButton.vue'

withDefaults(
  defineProps<{
    tone?: 'info' | 'ok' | 'warning' | 'error'
    title?: string
    /** It appears because of something just done, so a screen reader should say it. Leave out for standing notes. */
    live?: boolean
    /** Puts a cross at the end, read out as this. Left out, the notice cannot be closed. */
    closeLabel?: string
  }>(),
  { tone: 'info', title: undefined, closeLabel: undefined },
)
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div :class="['base-notice', tone]" :role="live ? (tone === 'error' ? 'alert' : 'status') : undefined">
    <slot name="icon" />
    <div class="body">
      <strong v-if="title">{{ title }}</strong>
      <div v-if="$slots.default" :class="{ small: title }"><slot /></div>
      <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
    </div>
    <BaseButton
      v-if="closeLabel"
      class="close"
      size="sm"
      variant="text"
      :aria-label="closeLabel"
      @click="emit('close')"
    >
      <template #icon><PhX weight="bold" aria-hidden="true" /></template>
    </BaseButton>
  </div>
</template>

<style scoped>
.base-notice {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4, 0.7rem);
  padding: var(--space-4, 0.7rem) var(--space-5, 1rem);
  border-radius: var(--radius);
}
.base-notice > :deep(svg) {
  flex: none;
  width: 1.7rem;
  height: 1.7rem;
}
.body {
  display: grid;
  flex: 1;
  gap: var(--space-1, 0.2rem);
  min-width: 0;
  overflow-wrap: break-word;
}
.small {
  font-size: var(--text-sm, 0.88rem);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3, 0.5rem);
  margin-top: var(--space-2, 0.35rem);
}
.base-notice .close {
  flex: none;
  /* As tall as it has to be to press, without making a notice of one line taller. */
  margin-block: calc(-1 * var(--space-3, 0.5rem));
  color: inherit;
}
.info {
  background: var(--transfer-soft);
  color: var(--info-ink, #1c4a80);
}
.ok {
  background: var(--primary-soft);
  color: var(--primary-dark);
}
.warning {
  background: var(--warn-soft);
  color: var(--warn-ink, #5c3d00);
}
.error {
  background: var(--danger-soft);
  color: var(--danger);
}
</style>

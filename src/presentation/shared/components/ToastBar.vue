<script setup lang="ts">
import { PhArrowCounterClockwise, PhCheckCircle, PhWarningCircle } from '@phosphor-icons/vue'
import { nextTick, useTemplateRef, watch } from 'vue'
import BaseButton from './BaseButton.vue'

const props = defineProps<{
  /** What to say; null while there is nothing. A new object is a new message, even in the same words. */
  message: { kind: 'ok' | 'error'; text: string } | null
  /** The button that takes back what was just done; left out, there is no button. */
  undoLabel?: string
}>()
const emit = defineEmits<{ undo: [] }>()

const el = useTemplateRef<HTMLElement>('el')

// Shown as a popover so it sits above an open dialog, where a plain fixed box would be hidden behind it.
watch(
  () => props.message,
  async (value) => {
    await nextTick()
    const box = el.value
    if (!value || !box || typeof box.showPopover !== 'function') return
    try {
      if (box.matches(':popover-open')) box.hidePopover()
      box.showPopover()
    } catch (error) {
      console.error('Không hiện được thông báo dạng nổi', error)
    }
  },
)
</script>

<template>
  <div v-if="message" ref="el" popover="manual" :class="['toast', message.kind]" role="status">
    <component :is="message.kind === 'ok' ? PhCheckCircle : PhWarningCircle" weight="fill" />
    <span class="text">{{ message.text }}</span>
    <BaseButton v-if="undoLabel" size="sm" class="undo" @click="emit('undo')">
      <template #icon><PhArrowCounterClockwise weight="bold" /></template>
      {{ undoLabel }}
    </BaseButton>
  </div>
</template>

<style scoped>
/* In large type a long button goes under the words instead of squeezing them. */
.toast {
  position: fixed;
  inset: auto 0.8rem calc(var(--tabbar-h) + env(safe-area-inset-bottom) + 0.8rem);
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4, 0.7rem);
  max-width: 34rem;
  margin: 0 auto;
  padding: 0.8rem 1rem;
  border: 0;
  border-radius: var(--radius);
  background: var(--toast-bg, #17382a);
  color: var(--on-solid, #ffffff);
  font-weight: 600;
  box-shadow: var(--shadow-toast, 0 10px 30px rgb(0 0 0 / 0.25));
}
.toast.error {
  background: var(--danger);
}
.toast > svg {
  flex: none;
  width: 1.6rem;
  height: 1.6rem;
}
.text {
  flex: 1 1 9rem;
  min-width: 0;
}
.undo {
  margin-left: auto;
}
@media (min-width: 900px) and (min-height: 501px) {
  .toast {
    inset: auto 1rem 1.5rem calc(var(--side-w) + 1rem);
  }
}
</style>

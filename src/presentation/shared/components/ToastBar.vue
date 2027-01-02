<script setup lang="ts">
import { PhArrowCounterClockwise, PhCheckCircle, PhWarningCircle, PhX } from '@phosphor-icons/vue'
import { nextTick, useTemplateRef, watch } from 'vue'
import BaseButton from './BaseButton.vue'
import MoneyText from './MoneyText.vue'

const props = defineProps<{
  /** What to say; null while there is nothing. A new object is a new message, even in the same words. */
  message: { kind: 'ok' | 'error'; text: string } | null
  /** The button that takes back what was just done; left out, there is no button. */
  undoLabel?: string
  /** The button that puts the message away before its time; left out, there is no button. */
  closeLabel?: string
}>()
const emit = defineEmits<{ undo: []; close: [] }>()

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
  <Transition name="toast">
    <div v-if="message" ref="el" popover="manual" :class="['toast', message.kind]" role="status">
      <component :is="message.kind === 'ok' ? PhCheckCircle : PhWarningCircle" weight="fill" />
      <span class="text"><MoneyText :text="message.text" /></span>
      <div v-if="undoLabel || closeLabel" class="actions">
        <BaseButton v-if="undoLabel" size="sm" @click="emit('undo')">
          <template #icon><PhArrowCounterClockwise weight="bold" /></template>
          {{ undoLabel }}
        </BaseButton>
        <BaseButton v-if="closeLabel" size="sm" @click="emit('close')">
          <template #icon><PhX weight="bold" /></template>
          {{ closeLabel }}
        </BaseButton>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* In large type a long button goes under the words instead of squeezing them. */
.toast {
  --from: var(--shift-toast);
  position: fixed;
  inset: auto var(--gap-tap, 12px) calc(var(--tabbar-h) + env(safe-area-inset-bottom) + var(--gap-tap, 12px));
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
  /* Runs again for every message: each one is hidden and shown anew. */
  animation: toast-in var(--dur-leave) var(--ease-out);
}
/* At the top, clear of the button to press again once the trouble is out of the way. */
.toast.error {
  --from: calc(-1 * var(--shift-toast));
  inset-block: calc(var(--topbar-h) + var(--space-3, 0.5rem)) auto;
  background: var(--danger);
}
.toast-leave-active {
  pointer-events: none;
  animation: fade-out var(--dur-fast) var(--ease-out) forwards;
}
@keyframes toast-in {
  from {
    opacity: 0;
    transform: translateY(var(--from));
  }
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
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--gap-tap, 12px);
  margin-left: auto;
}
@media (min-width: 900px) and (min-height: 501px) {
  .toast {
    inset: auto 1rem 1.5rem calc(var(--side-w) + 1rem);
  }
  .toast.error {
    inset-block: 1.5rem auto;
  }
}
</style>

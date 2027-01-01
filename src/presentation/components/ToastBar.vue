<script setup lang="ts">
import { PhArrowCounterClockwise, PhCheckCircle, PhWarningCircle } from '@phosphor-icons/vue'
import { nextTick, ref, watch } from 'vue'
import { dismissToast, toast } from '../../composition/store'

const el = ref<HTMLElement | null>(null)

// Shown as a popover so it sits above an open dialog, where a plain fixed box would be hidden behind it.
watch(toast, async (value) => {
  await nextTick()
  const box = el.value
  if (!value || !box || typeof box.showPopover !== 'function') return
  try {
    if (box.matches(':popover-open')) box.hidePopover()
    box.showPopover()
  } catch (error) {
    console.error('Không hiện được thông báo dạng nổi', error)
  }
})

function undo() {
  const action = toast.value?.undo
  dismissToast()
  action?.()
}
</script>

<template>
  <div v-if="toast" ref="el" popover="manual" :class="['toast', toast.kind]" role="status">
    <component :is="toast.kind === 'ok' ? PhCheckCircle : PhWarningCircle" weight="fill" />
    <span class="grow">{{ toast.text }}</span>
    <button v-if="toast.undo" type="button" class="btn btn-sm" @click="undo">
      <PhArrowCounterClockwise weight="bold" />
      Lấy lại
    </button>
  </div>
</template>

<style scoped>
.toast:popover-open {
  inset: auto 0.8rem calc(var(--tabbar-h) + env(safe-area-inset-bottom) + 0.8rem);
  border: 0;
}
@media (min-width: 900px) and (min-height: 501px) {
  .toast:popover-open {
    inset: auto 1rem 1.5rem calc(var(--side-w) + 1rem);
  }
}
</style>

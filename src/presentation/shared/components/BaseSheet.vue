<script setup lang="ts">
import { PhX } from '@phosphor-icons/vue'
import { onMounted, ref, watch } from 'vue'
import BaseButton from './BaseButton.vue'

const props = withDefaults(defineProps<{ open: boolean; title: string; closeLabel?: string }>(), {
  closeLabel: 'Đóng',
})
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement | null>(null)

function sync() {
  const el = dialog.value
  if (!el) return
  if (props.open && !el.open) el.showModal()
  else if (!props.open && el.open) el.close()
}

function onCancel(event: Event) {
  if (!event.cancelable) return // The browser closes it regardless; `onNativeClose` takes over.
  event.preventDefault()
  emit('close')
}

/** A browser may shut the dialog by itself, as on a second Esc. Whether it closes is the parent's answer. */
function onNativeClose() {
  if (!props.open || dialog.value?.open) return
  sync()
  emit('close')
}

onMounted(sync)
watch(() => props.open, sync)
</script>

<template>
  <!-- A tap on the dark area around the sheet does nothing: it is too easy to hit while typing. -->
  <dialog ref="dialog" class="sheet" :aria-label="title" @cancel="onCancel" @close="onNativeClose">
    <template v-if="open">
      <div class="sheet-head">
        <h2>{{ title }}</h2>
        <BaseButton size="sm" @click="emit('close')">
          <template #icon><PhX weight="bold" /></template>
          {{ closeLabel }}
        </BaseButton>
      </div>
      <div class="sheet-body">
        <slot />
      </div>
    </template>
  </dialog>
</template>

<style scoped>
.sheet {
  width: min(34rem, 100%);
  max-width: 100%;
  max-height: 92dvh;
  margin: auto auto 0;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sheet, 22px) var(--radius-sheet, 22px) 0 0;
  background: var(--bg);
  color: var(--ink);
  overflow: auto;
  overscroll-behavior: contain;
}
/* Opening it puts the cursor on the sheet itself in some browsers: nothing there to point at. */
.sheet:focus-visible {
  outline: none;
}
.sheet::backdrop {
  background: var(--backdrop, rgb(20 25 20 / 0.55));
}
@media (min-width: 700px) {
  .sheet {
    margin: auto;
    border-radius: var(--radius-sheet, 22px);
  }
}
.sheet-head {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: var(--space-4, 0.7rem);
  padding: 0.9rem 1rem;
  background: var(--bg);
  border-bottom: 1px solid var(--line);
}
.sheet-head h2 {
  flex: 1;
  font-size: var(--text-xl, 1.2rem);
  line-height: 1.25;
}
.sheet-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem 1rem calc(1.2rem + env(safe-area-inset-bottom));
}
</style>

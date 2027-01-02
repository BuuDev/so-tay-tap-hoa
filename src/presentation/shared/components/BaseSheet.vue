<script setup lang="ts">
import { PhX } from '@phosphor-icons/vue'
import { nextTick, onMounted, ref, watch } from 'vue'
import BaseButton from './BaseButton.vue'
import { leavePicture } from './leavingPicture'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    closeLabel?: string
    /** 'slide' comes up from the bottom; 'pop' is for a question, which is simply there. */
    motion?: 'slide' | 'pop'
    /** False when a button inside already means the same. Esc still closes it. */
    withClose?: boolean
  }>(),
  { closeLabel: 'Đóng', motion: 'slide', withClose: true },
)
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement | null>(null)

function sync() {
  const el = dialog.value
  if (!el) return
  if (props.open && !el.open) {
    el.showModal()
    void toTop()
  } else if (!props.open && el.open) {
    // Runs before what the sheet held is taken out of it, so there is still something to take a picture of.
    leavePicture(el)
    el.close()
  }
}

/** Safari keeps how far the sheet was scrolled the last time it was open. */
async function toTop() {
  await nextTick()
  if (dialog.value) dialog.value.scrollTop = 0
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
  <dialog
    ref="dialog"
    :class="['sheet', motion]"
    :aria-label="title"
    @cancel="onCancel"
    @close="onNativeClose"
    @touchstart.passive="() => {}"
  >
    <template v-if="open">
      <div class="sheet-head">
        <h2>{{ title }}</h2>
        <BaseButton v-if="withClose" size="sm" @click="emit('close')">
          <template #icon><PhX weight="bold" /></template>
          {{ closeLabel }}
        </BaseButton>
      </div>
      <div class="sheet-body">
        <slot />
      </div>
      <!-- Stays in view at the bottom, whatever there is to read above it. -->
      <div v-if="$slots.footer" class="sheet-foot"><slot name="footer" /></div>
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
  padding: var(--space-4, 0.7rem) var(--gutter, 16px);
  background: var(--bg);
  border-bottom: 1px solid var(--line);
}
.sheet-head h2 {
  flex: 1;
  font-size: var(--text-xl, 1.2rem);
  line-height: 1.25;
  text-wrap: balance;
}
.sheet-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem var(--gutter, 16px) calc(1.2rem + env(safe-area-inset-bottom));
}
.sheet-body:not(:last-child) {
  padding-bottom: 1rem;
}
.sheet-foot {
  position: sticky;
  bottom: 0;
  z-index: 1;
  padding: var(--space-4, 0.7rem) var(--gutter, 16px) calc(var(--space-5, 1rem) + env(safe-area-inset-bottom));
  background: var(--bg);
  border-top: 1px solid var(--line);
}

.sheet[open] {
  animation: sheet-in var(--dur-sheet) var(--ease-ios);
}
.sheet[open]::backdrop {
  animation: fade-in var(--dur-sheet) var(--ease-out);
}
.pop[open] {
  animation: pop-in var(--dur-fast) var(--ease-out);
}
/* The picture left behind by a sheet that has closed already: see leavingPicture.ts. */
.leaving {
  pointer-events: none;
  animation: sheet-out var(--dur-leave) var(--ease-out) forwards;
}
.pop.leaving {
  animation: fade-out var(--dur-fast) var(--ease-out) forwards;
}
.leaving::backdrop {
  pointer-events: none;
  animation: fade-out var(--dur-leave) var(--ease-out) forwards;
}
@keyframes sheet-in {
  from {
    transform: translateY(var(--shift-sheet));
  }
}
@keyframes sheet-out {
  to {
    transform: translateY(var(--shift-sheet));
  }
}
@keyframes pop-in {
  from {
    opacity: 0;
    transform: scale(var(--pop-scale));
  }
}
/* Without the way up and down there would be nothing to see of it coming and going. */
@media (prefers-reduced-motion: reduce) {
  .sheet[open] {
    animation-name: fade-in;
  }
  .leaving {
    animation-name: fade-out;
  }
}
</style>

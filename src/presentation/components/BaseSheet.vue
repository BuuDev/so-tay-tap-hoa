<script setup lang="ts">
import { PhX } from '@phosphor-icons/vue'
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{ open: boolean; title: string }>()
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
        <button type="button" class="btn btn-sm" @click="emit('close')">
          <PhX weight="bold" />
          Đóng
        </button>
      </div>
      <div class="sheet-body">
        <slot />
      </div>
    </template>
  </dialog>
</template>

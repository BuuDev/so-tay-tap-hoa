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

onMounted(sync)
watch(() => props.open, sync)

/** A tap on the dark area around the sheet closes it. */
function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) emit('close')
}
</script>

<template>
  <dialog ref="dialog" class="sheet" :aria-label="title" @cancel.prevent="emit('close')" @click="onBackdrop">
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

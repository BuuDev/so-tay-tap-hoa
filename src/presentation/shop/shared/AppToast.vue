<script setup lang="ts">
import { computed } from 'vue'
import { dismissToast, toast } from '../../../composition/shop'
import { ToastBar } from '../../shared/components'
import { toastText, UNDO_LABEL } from './messages.texts'

const message = computed(() => toast.value && { kind: toast.value.kind, text: toastText(toast.value.text) })
const undoLabel = computed(() => (toast.value?.undo ? UNDO_LABEL[toast.value.undoKind ?? 'change'] : undefined))

function undo() {
  const action = toast.value?.undo
  dismissToast()
  action?.()
}
</script>

<template>
  <ToastBar :message="message" :undo-label="undoLabel" @undo="undo" />
</template>

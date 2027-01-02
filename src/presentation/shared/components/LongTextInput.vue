<script setup lang="ts">
import { useTemplateRef } from 'vue'

// Everything else a box can take (maxlength, autocomplete, aria-label...) is passed straight on to the box itself.
defineOptions({ inheritAttrs: false })
const model = defineModel<string>({ required: true })

const el = useTemplateRef<HTMLTextAreaElement>('el')
defineExpose({ focus: () => el.value?.focus() })

/** What is kept is still one line: a break that was pasted in becomes a space. */
function onInput(event: Event) {
  const box = event.target as HTMLTextAreaElement
  if (/[\r\n]/.test(box.value)) {
    const caret = box.selectionStart
    box.value = box.value.replace(/\r\n?|\n/g, ' ')
    box.setSelectionRange(caret, caret)
  }
  model.value = box.value
}

/** Enter does what it does in a box of one line. While a word is being put together it belongs to the keyboard. */
function onEnter(event: KeyboardEvent) {
  if (event.isComposing) return
  event.preventDefault()
  el.value?.form?.requestSubmit()
}
</script>

<template>
  <!-- The same words, unseen, give the box its height: it grows with them at any width and type size. -->
  <div class="base-long-input" :data-text="model">
    <textarea ref="el" v-bind="$attrs" class="box" rows="1" :value="model" @input="onInput" @keydown.enter="onEnter" />
  </div>
</template>

<style scoped>
.base-long-input {
  position: relative;
}
.base-long-input::after {
  content: attr(data-text) ' ';
  display: block;
  visibility: hidden;
}
.base-long-input::after,
.box {
  width: 100%;
  min-height: max(var(--tap, 44px), var(--control-h, 3rem));
  /* A single line stands in the middle, as in a box of one line. */
  padding: calc((max(var(--tap, 44px), var(--control-h, 3rem)) - 1.4em) / 2 - var(--border-thick, 2px))
    var(--space-4, 0.7rem);
  border: var(--border-thick, 2px) solid var(--field-border, #8a806b);
  font-weight: 500;
  line-height: 1.4;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}
.box {
  position: absolute;
  inset: 0;
  height: 100%;
  margin: 0;
  border-radius: var(--radius-control, 12px);
  background: var(--surface);
  color: var(--ink);
  overflow: hidden;
  resize: none;
}
.box:focus {
  outline: var(--border-thick, 2px) solid var(--primary);
  outline-offset: 0;
  border-color: var(--primary);
}
.box[aria-invalid='true'] {
  border-color: var(--danger);
  background: var(--danger-soft);
}
.box:disabled {
  background: var(--surface-2);
  color: var(--muted);
}
</style>

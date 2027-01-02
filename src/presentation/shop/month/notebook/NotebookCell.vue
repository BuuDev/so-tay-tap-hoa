<script setup lang="ts">
import { PhPlus } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'
import type { MethodOption } from '../../shared/methods'
import { TABLE } from './notebook.texts'

defineProps<{
  id: string
  day: number
  method: MethodOption
  text: string
  /** What was typed could not be read, so it is not saved. */
  unreadable: boolean
  /** The box typed in last, which offers to add a figure. */
  last: boolean
  /** What the book holds, in full, under the box; '' for nothing to say. */
  below: string
}>()
const emit = defineEmits<{
  focused: [input: HTMLInputElement]
  typed: [input: HTMLInputElement]
  left: []
  pressed: [event: KeyboardEvent]
  addFigure: [input: HTMLInputElement]
}>()
const input = useTemplateRef<HTMLInputElement>('input')
const withBox = (act: (box: HTMLInputElement) => void) => input.value && act(input.value)
</script>

<template>
  <div class="cell" role="cell">
    <input
      :id="id"
      ref="input"
      :value="text"
      :class="['box', method.tone, { bad: unreadable, long: text.length > 6 }]"
      type="text"
      inputmode="decimal"
      autocomplete="off"
      enterkeyhint="next"
      placeholder="0"
      :aria-label="TABLE.box(method.label, day)"
      :aria-invalid="unreadable ? 'true' : undefined"
      @focus="withBox((box) => emit('focused', box))"
      @input="withBox((box) => emit('typed', box))"
      @blur="emit('left')"
      @keydown="emit('pressed', $event)"
    />
    <span v-if="unreadable" class="below bad-text">{{ TABLE.unreadable }}</span>
    <span v-else-if="below" class="below">{{ below }}</span>
    <!--
      mousedown is held back so the box keeps the cursor and the keyboard stays up. Its room is kept while the box is
      empty, so the rows below do not move with the first figure typed.
    -->
    <button
      v-if="last"
      type="button"
      class="add"
      tabindex="-1"
      :aria-label="TABLE.addFigureTo(method.label, day)"
      :style="{ visibility: text.trim() === '' ? 'hidden' : undefined }"
      @mousedown.prevent
      @click="withBox((box) => emit('addFigure', box))"
    >
      <PhPlus weight="bold" />
      {{ TABLE.addFigure }}
    </button>
  </div>
</template>

<style scoped src="./notebookCell.css"></style>

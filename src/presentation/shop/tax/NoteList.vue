<script setup lang="ts">
import type { Note } from './taxNotes.texts'

defineProps<{ notes: Note[] }>()

/** A web address may go on to the next line after a dot; told this way, copying it still gives the address alone. */
const pieces = (text: string) => text.split(/\.(?=\p{L})/u)
</script>

<template>
  <ul class="notes">
    <li v-for="note in notes" :key="note.text">
      <strong v-if="note.lead">{{ note.lead }}</strong>{{ ' '
      }}<template v-for="(piece, index) in pieces(note.text)" :key="index"
        ><template v-if="index > 0">.<wbr /></template>{{ piece }}</template
      >
    </li>
  </ul>
</template>

<style scoped>
.notes {
  margin: 0;
  padding-left: 1.3rem;
  list-style: disc;
  overflow-wrap: anywhere;
}
.notes li + li {
  margin-top: 0.45rem;
}
</style>

<script setup lang="ts">
import type { Note } from './taxNotes.texts'

defineProps<{ notes: Note[] }>()
</script>

<template>
  <ul class="notes">
    <li v-for="note in notes" :key="note.text">
      <strong v-if="note.lead">{{ note.lead }}</strong> {{ note.text }}
    </li>
  </ul>
</template>

<style scoped>
.notes {
  display: grid;
  gap: 0.45rem;
  margin: 0;
  padding-left: 1.3rem;
  list-style: disc;
}
</style>

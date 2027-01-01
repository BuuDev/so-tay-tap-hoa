<script setup lang="ts">
import { PhBookOpenText, PhDesktop, PhInfo } from '@phosphor-icons/vue'
import { GLOSSARY } from '../../../domain/tax'
import { DisclosureBox } from '../../shared/components'
import NoteList from './NoteList.vue'
import { COMPUTER_TITLE, computerNotes, GLOSSARY_TITLE, OTHER_NOTES, OTHER_TITLE } from './taxNotes.texts'

defineProps<{ year: number }>()
</script>

<template>
  <DisclosureBox :title="COMPUTER_TITLE">
    <template #icon><PhDesktop weight="duotone" aria-hidden="true" /></template>
    <NoteList :notes="computerNotes(year)" />
  </DisclosureBox>

  <DisclosureBox :title="OTHER_TITLE">
    <template #icon><PhInfo weight="duotone" aria-hidden="true" /></template>
    <NoteList :notes="OTHER_NOTES" />
  </DisclosureBox>

  <DisclosureBox :title="GLOSSARY_TITLE">
    <template #icon><PhBookOpenText weight="duotone" aria-hidden="true" /></template>
    <dl class="glossary">
      <template v-for="item in GLOSSARY" :key="item.term">
        <dt>{{ item.term }}</dt>
        <dd>{{ item.meaning }}</dd>
      </template>
    </dl>
  </DisclosureBox>
</template>

<style scoped>
.glossary {
  display: grid;
  gap: 0.3rem;
  margin: 0;
}
.glossary dt {
  margin-top: 0.6rem;
  font-weight: 700;
}
.glossary dd {
  margin: 0;
  color: var(--muted);
}
</style>

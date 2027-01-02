<script setup lang="ts">
import { PhListMagnifyingGlass } from '@phosphor-icons/vue'
import { ACTION_LABEL, type FieldAction, type FormSection, type GuideValue } from '../../../domain/tax'
import { DisclosureBox, NoticeBar } from '../../shared/components'
import FieldTag from './FieldTag.vue'
import FormFieldItem from './FormFieldItem.vue'
import { FIELDS_TEXTS } from './tax.texts'

defineProps<{ sections: FormSection[]; threshold: number; over: boolean }>()
const emit = defineEmits<{ copy: [value: GuideValue] }>()

const ACTIONS = Object.keys(ACTION_LABEL) as FieldAction[]

/** The part with figures to type is the one people come for; the others wait folded. */
const hasFigures = (section: FormSection) => section.fields.some((field) => field.action === 'type')
</script>

<template>
  <DisclosureBox :title="FIELDS_TEXTS.title">
    <template #icon><PhListMagnifyingGlass weight="duotone" aria-hidden="true" /></template>
    <p>{{ FIELDS_TEXTS.onlineSales }}</p>
    <p class="muted small">{{ FIELDS_TEXTS.forWhom(threshold) }}</p>
    <div class="legend">
      <FieldTag v-for="action in ACTIONS" :key="action" :action="action" />
    </div>
    <NoticeBar v-if="over" tone="error" class="small">{{ FIELDS_TEXTS.notForOver }}</NoticeBar>
    <DisclosureBox
      v-for="section in sections"
      :key="section.title"
      class="section"
      :title="section.title"
      :open="hasFigures(section)"
    >
      <NoticeBar v-if="section.note" class="small">{{ section.note }}</NoticeBar>
      <ul class="fields">
        <FormFieldItem
          v-for="field in section.fields"
          :key="field.code"
          :field="field"
          @copy="(value) => emit('copy', value)"
        />
      </ul>
    </DisclosureBox>
    <p class="small muted">{{ FIELDS_TEXTS.unsure }}</p>
  </DisclosureBox>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
/* It stands inside a box already. */
.section {
  margin: 0 calc(-1 * var(--space-3));
  box-shadow: none;
}
/* On a phone a rule is enough to part them: a frame inside a frame leaves the words too narrow a column. */
@media (max-width: 620px) {
  .section {
    margin-inline: 0;
    border-width: var(--border-thin) 0 0;
    border-radius: 0;
  }
  .section > :deep(.head) {
    padding: var(--space-4) 0 0;
  }
  .section > :deep(.body) {
    padding: var(--space-3) 0 0;
  }
}
.fields {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>

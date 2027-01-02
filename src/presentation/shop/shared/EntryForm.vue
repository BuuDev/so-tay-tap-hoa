<script setup lang="ts">
import { PhCheckCircle } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'
import type { EntryDraft } from '../../../composition/shop'
import type { Entry } from '../../../domain/revenue'
import {
  ActionRow,
  BaseButton,
  BaseField,
  DisclosureBox,
  LongTextInput,
  SegmentedControl,
} from '../../shared/components'
import AmountInput from './AmountInput.vue'
import { ENTRY_FORM } from './entry.texts'
import { METHODS } from './methods'
import { useEntryForm } from './useEntryForm'

const props = defineProps<{
  date: string
  editing?: Entry | null
  idPrefix: string
  /** Where to keep a new entry while it is typed, so it outlives this form. Editing never touches it. */
  draft?: EntryDraft
}>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const amountBox = useTemplateRef<InstanceType<typeof AmountInput>>('amountBox')
const { fields, noAmount, leftover, noteOpen, mayClose, submit } = useEntryForm(
  props,
  () => emit('saved'),
  () => void amountBox.value?.focus(),
)
defineExpose({ mayClose })
</script>

<template>
  <form class="entry-form" @submit.prevent="submit">
    <AmountInput
      :id="`${idPrefix}-amount`"
      ref="amountBox"
      v-model="fields.amount"
      :label="ENTRY_FORM.amount"
      :error="noAmount ? ENTRY_FORM.noAmount : undefined"
      quick
    />

    <BaseField :label="ENTRY_FORM.method" group>
      <SegmentedControl v-model="fields.method" :options="METHODS" />
    </BaseField>

    <p v-if="leftover && !editing" class="leftover">{{ ENTRY_FORM.leftover }}</p>
    <ActionRow>
      <BaseButton v-if="editing" size="lg" @click="emit('cancel')">{{ ENTRY_FORM.cancelChange }}</BaseButton>
      <BaseButton type="submit" variant="primary" size="lg">
        <template #icon><PhCheckCircle weight="duotone" /></template>
        {{ editing ? ENTRY_FORM.saveChange : ENTRY_FORM.write }}
      </BaseButton>
    </ActionRow>

    <!-- After the button: seldom needed, and they would push the button out of view. -->
    <p v-if="!editing" class="muted small">{{ ENTRY_FORM.methodHint }}</p>
    <DisclosureBox class="note" :title="ENTRY_FORM.noteTitle" :open="noteOpen">
      <LongTextInput :id="`${idPrefix}-note`" v-model="fields.note" maxlength="200" :aria-label="ENTRY_FORM.note" />
    </DisclosureBox>
  </form>
</template>

<style scoped>
.entry-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}
/* A small part of this form, not a card of its own. */
.note {
  --card-pad: 0.6rem;
  --text-lg: 1rem;
  border-radius: var(--radius-control);
}
.leftover {
  font-weight: 600;
  color: var(--warn);
}
</style>

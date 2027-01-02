<script setup lang="ts">
import { PhNotePencil } from '@phosphor-icons/vue'
import type { EntryDraft } from '../../../composition/shop'
import type { Entry } from '../../../domain/revenue'
import { BaseCard, SegmentedControl, type SegmentOption } from '../../shared/components'
import EntryForm from '../shared/EntryForm.vue'
import { TODAY } from './today.texts'

defineProps<{ date: string; day: 'today' | 'yesterday'; editing: Entry | null; draft: EntryDraft }>()
const emit = defineEmits<{ pickDay: [day: 'today' | 'yesterday' | 'other']; done: [] }>()

// "Chọn ngày" leads to the calendar, so it never stays chosen.
const DAYS: SegmentOption<'today' | 'yesterday' | 'other'>[] = [
  { value: 'yesterday', label: TODAY.yesterday },
  { value: 'today', label: TODAY.today },
  { value: 'other', label: TODAY.otherDay },
]
</script>

<template>
  <BaseCard
    id="today-form"
    :class="['part today-form', { repeated: !editing }]"
    :title="editing ? TODAY.edit : TODAY.write"
  >
    <template #icon><PhNotePencil weight="duotone" /></template>
    <!-- An entry being changed stays on its day, and the form gets the room. -->
    <SegmentedControl
      v-if="!editing"
      :model-value="day"
      :options="DAYS"
      @update:model-value="emit('pickDay', $event)"
    />
    <p class="muted small">{{ TODAY.writingFor(date) }}</p>
    <EntryForm
      :date="date"
      :editing="editing"
      id-prefix="today"
      :draft="draft"
      @saved="emit('done')"
      @cancel="emit('done')"
    />
  </BaseCard>
</template>

<style scoped>
.today-form {
  gap: var(--space-3);
}
/* A title that only repeats the bar at the top, or the question over the card, gives way to the amount box. */
.repeated > :deep(.head) {
  display: none;
}
</style>

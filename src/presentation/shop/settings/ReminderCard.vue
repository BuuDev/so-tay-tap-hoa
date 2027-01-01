<script setup lang="ts">
import { PhBellRinging } from '@phosphor-icons/vue'
import { ref } from 'vue'
import {
  DEFAULT_REMINDER_TIME,
  REMINDER_TIMES,
  reminderFile,
  type ReminderTime,
} from '../../../domain/reminder/reminder'
import { BaseButton, BaseCard, BaseField, SelectInput, type SelectOption } from '../../shared/components'
import { REMINDER_TEXTS, spokenTime } from './settings.texts'

const TIMES: SelectOption<ReminderTime>[] = REMINDER_TIMES.map((value) => ({ value, label: spokenTime(value) }))

const time = ref<ReminderTime>(DEFAULT_REMINDER_TIME)
</script>

<template>
  <BaseCard :title="REMINDER_TEXTS.title">
    <template #icon><PhBellRinging weight="duotone" aria-hidden="true" /></template>
    <p class="muted small">{{ REMINDER_TEXTS.hint }}</p>
    <BaseField id="reminder-time" v-slot="{ control }" :label="REMINDER_TEXTS.time">
      <SelectInput v-model="time" v-bind="control" :options="TIMES" />
    </BaseField>
    <BaseButton variant="primary" size="lg" :href="`./${reminderFile(time)}`">
      <template #icon><PhBellRinging weight="duotone" aria-hidden="true" /></template>
      {{ REMINDER_TEXTS.set(time) }}
    </BaseButton>
    <ul class="notes small">
      <li v-for="note in REMINDER_TEXTS.notes" :key="note">{{ note }}</li>
    </ul>
  </BaseCard>
</template>

<style scoped>
.notes {
  display: grid;
  gap: 0.45rem;
  margin: 0;
  padding-left: 1.3rem;
}
</style>

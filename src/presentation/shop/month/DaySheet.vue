<script setup lang="ts">
import { PhMoonStars } from '@phosphor-icons/vue'
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { longDate, type Entry } from '../../../domain/revenue'
import { BaseButton, BaseCard, BaseSheet } from '../../shared/components'
import { scrollMotion } from '../../shared/scrollMotion'
import EntryForm from '../shared/EntryForm.vue'
import EntryList from '../shared/EntryList.vue'
import { DAY } from './month.texts'

const props = defineProps<{
  /** The day shown; null keeps the sheet shut. */
  date: string | null
  entries: Entry[]
  /** Marked closed, with nothing written. */
  off: boolean
}>()
const emit = defineEmits<{ close: []; markOff: [off: boolean] }>()

const editing = ref<Entry | null>(null)
watch(
  () => props.date,
  () => (editing.value = null),
)

/** With several entries above it the form is out of view, and the press would seem to do nothing. */
async function startEdit(entry: Entry) {
  editing.value = entry
  await nextTick()
  const card = document.getElementById('day-form')
  card?.scrollIntoView({ behavior: scrollMotion(card), block: 'start' })
}

const form = useTemplateRef<InstanceType<typeof EntryForm>>('form')
async function close() {
  if ((await form.value?.mayClose()) !== false) emit('close')
}
</script>

<template>
  <BaseSheet :open="date !== null" :title="date ? longDate(date) : ''" @close="close">
    <template v-if="date">
      <BaseCard>
        <EntryList v-if="entries.length > 0" :items="entries" @edit="startEdit" />
        <template v-else>
          <div v-if="off" class="row">
            <PhMoonStars weight="duotone" size="28" />
            <strong class="grow">{{ DAY.isOff }}</strong>
          </div>
          <BaseButton :variant="off ? 'secondary' : 'accent'" @click="emit('markOff', !off)">
            <template #icon><PhMoonStars weight="duotone" /></template>
            {{ off ? DAY.unmarkOff : DAY.markOff }}
          </BaseButton>
        </template>
      </BaseCard>
      <BaseCard id="day-form" class="day-form" :title="editing ? DAY.edit : DAY.add">
        <EntryForm
          ref="form"
          :date="date"
          :editing="editing"
          id-prefix="day"
          @saved="editing = null"
          @cancel="editing = null"
        />
      </BaseCard>
      <BaseButton size="lg" block @click="close">{{ DAY.close }}</BaseButton>
    </template>
  </BaseSheet>
</template>

<style scoped>
/* Clear of the head of the sheet, which stays in view and may be two lines tall. */
.day-form {
  scroll-margin-top: 6.2rem;
}
</style>

<script setup lang="ts">
import ActionRow from './ActionRow.vue'
import BaseButton from './BaseButton.vue'
import BaseSheet from './BaseSheet.vue'
import MoneyText from './MoneyText.vue'

defineProps<{
  /** What is asked; null while there is nothing to ask, which keeps the dialog shut. */
  question: { title: string; text: string; yes: string; no?: string; danger?: boolean } | null
  /** The button that declines, when the question does not name its own. */
  noLabel: string
}>()
const emit = defineEmits<{ answer: [yes: boolean] }>()
</script>

<template>
  <!-- No button to close it: the one that declines does that, and the title has the whole width. -->
  <BaseSheet
    :open="question !== null"
    :title="question?.title ?? ''"
    motion="pop"
    :with-close="false"
    @close="emit('answer', false)"
  >
    <p v-if="question"><MoneyText :text="question.text" /></p>
    <template #footer>
      <ActionRow v-if="question" :main-last="question.danger">
        <BaseButton size="lg" @click="emit('answer', false)">{{ question.no ?? noLabel }}</BaseButton>
        <BaseButton size="lg" :variant="question.danger ? 'danger' : 'primary'" @click="emit('answer', true)">
          {{ question.yes }}
        </BaseButton>
      </ActionRow>
    </template>
  </BaseSheet>
</template>

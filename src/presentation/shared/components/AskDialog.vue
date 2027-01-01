<script setup lang="ts">
import BaseButton from './BaseButton.vue'
import BaseSheet from './BaseSheet.vue'

defineProps<{
  /** What is asked; null while there is nothing to ask, which keeps the dialog shut. */
  question: { title: string; text: string; yes: string; no?: string; danger?: boolean } | null
  /** The button that declines, when the question does not name its own. */
  noLabel: string
}>()
const emit = defineEmits<{ answer: [yes: boolean] }>()
</script>

<template>
  <BaseSheet :open="question !== null" :title="question?.title ?? ''" @close="emit('answer', false)">
    <template v-if="question">
      <p>{{ question.text }}</p>
      <div class="row wrap">
        <BaseButton size="lg" class="grow answer" @click="emit('answer', false)">
          {{ question.no ?? noLabel }}
        </BaseButton>
        <BaseButton
          size="lg"
          class="grow answer"
          :variant="question.danger ? 'danger' : 'primary'"
          @click="emit('answer', true)"
        >
          {{ question.yes }}
        </BaseButton>
      </div>
    </template>
  </BaseSheet>
</template>

<style scoped>
/*
 * Two to a line while each fits its half; otherwise one under the other, so no answer breaks in two.
 * Only an answer longer than the whole line still wraps.
 */
.row .answer {
  flex: 1 1 calc(50% - var(--space-4, 0.7rem));
  min-width: fit-content;
  padding-inline: var(--space-4, 0.7rem);
}
</style>

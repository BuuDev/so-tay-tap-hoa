<script setup lang="ts">
import { PhListChecks } from '@phosphor-icons/vue'
import { computed } from 'vue'
import type { GuideStep, GuideValue } from '../../../domain/tax'
import { BaseCard, StatusBadge } from '../../shared/components'
import { STEPS_TEXTS } from './tax.texts'
import TaxStep from './TaxStep.vue'

const props = defineProps<{
  steps: GuideStep[]
  /** The ids of the steps ticked for this year. */
  ticked: string[]
  /** The step to work on now; it is the one unfolded. */
  current: string | null
  /** The year went over the threshold, so these steps are not the ones to follow. */
  over: boolean
  /** Some months have nothing written. */
  hasGaps: boolean
}>()
const emit = defineEmits<{ toggle: [id: string]; copy: [value: GuideValue]; openYear: []; showFields: [] }>()

const doneCount = computed(() => props.steps.filter((step) => props.ticked.includes(step.id)).length)
</script>

<template>
  <BaseCard :title="STEPS_TEXTS.title">
    <template #icon><PhListChecks weight="duotone" aria-hidden="true" /></template>
    <StatusBadge class="progress" tone="ok">{{ STEPS_TEXTS.progress(doneCount, steps.length) }}</StatusBadge>
    <p v-if="over" class="muted small">{{ STEPS_TEXTS.notForOver }}</p>
    <p class="muted small">{{ STEPS_TEXTS.onlyForYou }}</p>
    <ol class="steps">
      <TaxStep
        v-for="(step, index) in steps"
        :key="step.id"
        :step="step"
        :number="index + 1"
        :done="ticked.includes(step.id)"
        :open="step.id === current"
        :has-gaps="hasGaps"
        @toggle="emit('toggle', step.id)"
        @copy="(value) => emit('copy', value)"
        @open-year="emit('openYear')"
        @show-fields="emit('showFields')"
      />
    </ol>
  </BaseCard>
</template>

<style scoped>
.progress {
  justify-self: start;
}
/* Boxes in a card: a little wider than the text around them, or large type is left a narrow column. */
.steps {
  display: grid;
  gap: var(--space-4);
  margin: 0 calc(-1 * var(--space-3));
  padding: 0;
  list-style: none;
}
@media (max-width: 620px) {
  .steps {
    display: block;
    margin-inline: 0;
  }
}
</style>

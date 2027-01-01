<script setup lang="ts">
import { PhWarning } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatVnd } from '../../../domain/revenue'
import type { TaxEstimate, TaxRules } from '../../../domain/tax'
import { BaseCard, StatRow } from '../../shared/components'
import NoteList from './NoteList.vue'
import { OVER_TEXTS } from './tax.texts'

const props = defineProps<{
  rules: TaxRules
  estimate: TaxEstimate
  /** The quarter in which the year went over, when it is known. */
  crossing: number | null
}>()

const duties = computed(() =>
  [...(props.crossing ? [OVER_TEXTS.crossed(props.crossing)] : []), ...OVER_TEXTS.duties].map((text) => ({ text })),
)
</script>

<template>
  <BaseCard class="over" :title="OVER_TEXTS.title">
    <template #icon><PhWarning class="alarm" weight="duotone" aria-hidden="true" /></template>
    <StatRow :label="OVER_TEXTS.vat(rules.vatRate)" :value="formatVnd(estimate.vat)" />
    <StatRow :label="OVER_TEXTS.pit(rules.pitRate)" :value="formatVnd(estimate.pit)" />
    <p>
      {{ OVER_TEXTS.estimateBefore }} <strong class="money">{{ formatVnd(estimate.total) }}</strong>
      {{ OVER_TEXTS.estimateAfter }}
    </p>
    <NoteList :notes="duties" />
  </BaseCard>
</template>

<style scoped>
/* The colour of the notice that leads here, not the green of every other card. */
.over .alarm.alarm {
  color: var(--danger);
}
</style>

<script setup lang="ts">
import { openPart } from '../shared/openPart'
import PeriodNav from '../shared/PeriodNav.vue'
import { taxPeriod } from '../shared/periods'
import ThresholdCard from '../shared/ThresholdCard.vue'
import FormFields from './FormFields.vue'
import LedgerCard from './LedgerCard.vue'
import NextStepCard from './NextStepCard.vue'
import OverThresholdCard from './OverThresholdCard.vue'
import { FORM_FIELDS_BOX, showBox, stepBox } from './showBox'
import { TAX_TEXTS } from './tax.texts'
import TaxNotes from './TaxNotes.vue'
import TaxOutlook from './TaxOutlook.vue'
import TaxSteps from './TaxSteps.vue'
import { useTaxView } from './useTaxView'

const {
  year,
  settings,
  total,
  over,
  estimate,
  crossing,
  notices,
  missing,
  steps,
  formSections,
  ticked,
  current,
  next,
  toggleStep,
  copy,
  print,
  exportExcel,
} = useTaxView()
</script>

<template>
  <div class="page">
    <PeriodNav :period="taxPeriod" place="page" />

    <div class="cols">
      <div class="stack">
        <TaxOutlook :year="year" :total="total" :notices="notices" />
        <NextStepCard
          v-if="next"
          :number="next.number"
          :title="next.step.title"
          @open="showBox(stepBox(next.step.id))"
        />
        <OverThresholdCard v-if="over" :rules="settings" :estimate="estimate" :crossing="crossing" />
        <ThresholdCard :total="total" :year="year" />
        <LedgerCard :year="year" @print="print" @export-excel="exportExcel" />
      </div>

      <div class="stack">
        <TaxSteps
          :key="year"
          :steps="steps"
          :ticked="ticked"
          :current="current?.id ?? null"
          :over="over"
          :has-gaps="missing.length > 0"
          @toggle="toggleStep"
          @copy="copy"
          @open-year="openPart('year', 'months')"
          @show-fields="showBox(FORM_FIELDS_BOX)"
        />
        <FormFields
          :id="FORM_FIELDS_BOX"
          class="part"
          :sections="formSections"
          :threshold="settings.threshold"
          :over="over"
          @copy="copy"
        />
        <TaxNotes :year="year" />
        <p class="small muted">{{ TAX_TEXTS.source }}</p>
      </div>
    </div>
  </div>
</template>

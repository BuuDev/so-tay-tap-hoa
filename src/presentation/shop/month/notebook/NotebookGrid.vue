<script setup lang="ts">
import { PhNotebook, PhWarning } from '@phosphor-icons/vue'
import { markDayOff, settings } from '../../../../composition/shop'
import { BaseButton, BaseCard, DisclosureBox, NoticeBar } from '../../../shared/components'
import { NOTEBOOK, UNIT } from './notebook.texts'
import NotebookCheck from './NotebookCheck.vue'
import NotebookGuide from './NotebookGuide.vue'
import NotebookTable from './NotebookTable.vue'
import NotebookTotals from './NotebookTotals.vue'
import UnitPicker from './UnitPicker.vue'
import { useNotebookGrid } from './useNotebookGrid'

const props = defineProps<{ yearMonth: string }>()
const { month, rows, totals, progress, gap, bulkTotal, boxes, setUnit, dropBulk } = useNotebookGrid(props)
</script>

<template>
  <DisclosureBox class="guide" :title="UNIT.guide" :hint="UNIT.inUse(settings.typingUnit)">
    <template #icon><PhNotebook weight="duotone" /></template>
    <NotebookGuide />
    <UnitPicker :unit="settings.typingUnit" @pick="setUnit" />
  </DisclosureBox>

  <NoticeBar v-if="bulkTotal > 0" tone="warning" :title="NOTEBOOK.hasBulk(bulkTotal)">
    <template #icon><PhWarning weight="duotone" /></template>
    {{ NOTEBOOK.hasBulkMore }}
    <template #actions>
      <BaseButton size="sm" @click="dropBulk">{{ NOTEBOOK.dropBulk }}</BaseButton>
    </template>
  </NoticeBar>

  <!-- One block, so the bar with the sum stays in view only while the table is. -->
  <div class="table-block">
    <BaseCard class="table-card">
      <NotebookTable :month="month" :rows="rows" :boxes="boxes" @mark-off="markDayOff" />
    </BaseCard>
    <NotebookTotals :month="month" :total="totals.total" :progress="progress" />
  </div>
  <NotebookCheck :year-month="yearMonth" :month="month" :totals="totals" :gap="gap" />
</template>

<style scoped>
.guide {
  --card-pad: 0.7rem;
  --text-lg: 1rem;
}
.table-block {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}
.table-card {
  /* Keeps the head, whose corners are square so no row shows past them, clear of the card's round ones. */
  padding-top: 0.4rem;
}
</style>

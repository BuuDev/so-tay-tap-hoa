<script setup lang="ts">
import { PhCalendarDots, PhNotebook } from '@phosphor-icons/vue'
import { markDayOff, monthMode, today, viewMonth } from '../../../composition/shop'
import { SegmentedControl, type SegmentOption } from '../../shared/components'
import MonthBulkSheet from '../shared/MonthBulkSheet.vue'
import PeriodNav from '../shared/PeriodNav.vue'
import { monthPeriod } from '../shared/periods'
import PeriodTotals from '../shared/PeriodTotals.vue'
import DaySheet from './DaySheet.vue'
import { MONTH } from './month.texts'
import MonthBulkCard from './MonthBulkCard.vue'
import MonthCalendar from './MonthCalendar.vue'
import NotebookGrid from './notebook/NotebookGrid.vue'
import { useMonthView } from './useMonthView'
import WrittenDays from './WrittenDays.vue'

const { totals, bulkTotal, progress, days, written, openDate, openEntries, openIsOff, bulkOpen } = useMonthView()

const MODES: SegmentOption<'calendar' | 'notebook'>[] = [
  { value: 'calendar', label: MONTH.calendar, icon: PhCalendarDots },
  { value: 'notebook', label: MONTH.notebook, icon: PhNotebook },
]
</script>

<template>
  <div class="page">
    <PeriodNav :period="monthPeriod" place="page" />
    <SegmentedControl v-model="monthMode" :options="MODES" :label="MONTH.modes" />

    <NotebookGrid v-if="monthMode === 'notebook'" :year-month="viewMonth" />
    <div v-else class="cols">
      <div class="stack">
        <PeriodTotals :label="MONTH.total" :totals="totals" />
        <MonthCalendar :days="days" :today="today" :progress="progress" @open="openDate = $event" />
      </div>
      <div class="stack">
        <MonthBulkCard :total="bulkTotal" @open="bulkOpen = true" />
        <WrittenDays :days="written" @open="openDate = $event" />
      </div>
    </div>

    <DaySheet
      :date="openDate"
      :entries="openEntries"
      :off="openIsOff"
      @close="openDate = null"
      @mark-off="openDate && markDayOff(openDate, $event)"
    />
    <MonthBulkSheet :year-month="bulkOpen ? viewMonth : null" :written="bulkTotal > 0" @close="bulkOpen = false" />
  </div>
</template>

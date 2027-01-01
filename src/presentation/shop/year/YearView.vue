<script setup lang="ts">
import { viewYear } from '../../../composition/shop'
import MonthBulkSheet from '../shared/MonthBulkSheet.vue'
import PeriodNav from '../shared/PeriodNav.vue'
import { yearPeriod } from '../shared/periods'
import PeriodTotals from '../shared/PeriodTotals.vue'
import ThresholdCard from '../shared/ThresholdCard.vue'
import MonthTable from './MonthTable.vue'
import QuarterCard from './QuarterCard.vue'
import { useYearView } from './useYearView'
import { YEAR } from './year.texts'
import YearChart from './YearChart.vue'

const { summary, months, openMonth, bulkMonth, openBulk } = useYearView()
</script>

<template>
  <div class="page">
    <PeriodNav :period="yearPeriod" place="page" />
    <div class="cols">
      <div class="stack">
        <PeriodTotals :label="YEAR.total" :totals="summary" />
        <ThresholdCard :total="summary.total" :year="viewYear" />
        <QuarterCard :quarters="summary.quarters" />
      </div>
      <div class="stack">
        <YearChart :summary="summary" />
      </div>
    </div>
    <MonthTable :months="months" @open="openMonth" @copy="openMonth($event, 'notebook')" @write-total="openBulk" />

    <!-- Offered only for a month with nothing in it, so there is no such total yet. -->
    <MonthBulkSheet :year-month="bulkMonth" :written="false" @close="bulkMonth = null" />
  </div>
</template>

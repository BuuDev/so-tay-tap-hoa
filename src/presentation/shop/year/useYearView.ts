import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'
import { entries, monthMode, settings, today, view, viewMonth, viewYear } from '../../../composition/shop'
import { notebookGap, summarizeYear, yearMonthOf, type MonthTotal, type YearSummary } from '../../../domain/revenue'

export interface YearMonthRow extends MonthTotal {
  /** Later months cannot have revenue yet. */
  started: boolean
  /** How far it is from the total in the paper notebook; null when none was typed in. */
  gap: number | null
}

export interface YearViewModel {
  summary: ComputedRef<YearSummary>
  months: ComputedRef<YearMonthRow[]>
  openMonth: (month: number, mode?: 'calendar' | 'notebook') => void
  bulkMonth: Ref<string | null>
  openBulk: (month: number) => void
}

/** The year on screen, month by month, and the way from there to one month. */
export function useYearView(): YearViewModel {
  const summary = computed(() => summarizeYear(entries.value, viewYear.value))
  const yearMonth = (month: number) => yearMonthOf(viewYear.value, month)

  const months = computed<YearMonthRow[]>(() =>
    summary.value.months.map((month) => ({
      ...month,
      started: yearMonth(month.month) <= today.value.slice(0, 7),
      gap: notebookGap(month.total, settings.notebookTotals, yearMonth(month.month)),
    })),
  )

  function openMonth(month: number, mode = monthMode.value) {
    viewMonth.value = yearMonth(month)
    monthMode.value = mode
    view.value = 'month'
  }

  /** The month whose total is being written in the sheet. */
  const bulkMonth = ref<string | null>(null)
  const openBulk = (month: number) => (bulkMonth.value = yearMonth(month))
  // A new year can begin while the sheet is open; its figure must not land in that year.
  watch(viewYear, () => (bulkMonth.value = null))

  return { summary, months, openMonth, bulkMonth, openBulk }
}

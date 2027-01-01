import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'
import { entries, settings, today, viewMonth } from '../../../composition/shop'
import {
  calendarOf,
  entriesOn,
  isClosedDay,
  monthBulkOf,
  monthProgress,
  monthTotals,
  type CalendarDay,
  type Entry,
  type MonthProgress,
  type Totals,
} from '../../../domain/revenue'

export interface MonthDay extends CalendarDay {
  /** Money wins over a mark that the shop was closed. */
  state: 'written' | 'off' | 'missing'
}

export interface MonthViewModel {
  totals: ComputedRef<Totals>
  bulkTotal: ComputedRef<number>
  progress: ComputedRef<MonthProgress>
  days: ComputedRef<MonthDay[]>
  written: ComputedRef<MonthDay[]>
  openDate: Ref<string | null>
  openEntries: ComputedRef<Entry[]>
  openIsOff: ComputedRef<boolean>
  bulkOpen: Ref<boolean>
}

/** The month on screen: its totals, its days, and which sheet is open over it. */
export function useMonthView(): MonthViewModel {
  const totals = computed(() => monthTotals(entries.value, viewMonth.value))
  const bulkTotal = computed(() => {
    const bulk = monthBulkOf(entries.value, viewMonth.value)
    return bulk.cash + bulk.transfer
  })
  const progress = computed(() => monthProgress(entries.value, settings.daysOff, viewMonth.value, today.value))

  const stateOf = (day: CalendarDay): MonthDay['state'] => {
    if (day.count > 0) return 'written'
    return isClosedDay(day, settings.daysOff) ? 'off' : 'missing'
  }
  const days = computed<MonthDay[]>(() =>
    calendarOf(entries.value, viewMonth.value).map((day) => ({ ...day, state: stateOf(day) })),
  )
  /** Newest first. */
  const written = computed(() => days.value.filter((day) => day.state === 'written').reverse())

  const openDate = ref<string | null>(null)
  const openEntries = computed(() => entriesOn(entries.value, openDate.value ?? ''))
  const openIsOff = computed(() => days.value.some((day) => day.date === openDate.value && day.state === 'off'))

  const bulkOpen = ref(false)
  // A new month can begin while the sheet is open; its figure must not land in that month.
  watch(viewMonth, () => (bulkOpen.value = false))

  return { totals, bulkTotal, progress, days, written, openDate, openEntries, openIsOff, bulkOpen }
}

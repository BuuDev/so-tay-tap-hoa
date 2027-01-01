import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'
import { entries, monthMode, notify, today, todayDraft, viewMonth } from '../../../composition/shop'
import {
  addDays,
  entriesOn,
  monthOf,
  sumOf,
  summarizeYear,
  yearOf,
  type Entry,
  type YearSummary,
} from '../../../domain/revenue'
import { openPart } from '../shared/openPart'
import { leaveScreen } from '../shared/unfinished'
import { TODAY } from './today.texts'

export interface TodayViewModel {
  date: ComputedRef<string>
  editing: Ref<Entry | null>
  dayEntries: ComputedRef<Entry[]>
  dayTotal: ComputedRef<number>
  month: ComputedRef<number>
  year: ComputedRef<number>
  summary: ComputedRef<YearSummary>
  monthTotal: ComputedRef<number>
  pickDay: (day: 'today' | 'yesterday' | 'other') => Promise<void>
}

/** The day being written, what it holds already, and the entry being changed. */
export function useTodayView(): TodayViewModel {
  // Typing survives a look at another screen; with nothing typed, the form opens afresh on today.
  if (todayDraft.amount === 0 && todayDraft.note === '') {
    todayDraft.day = 'today'
    todayDraft.method = 'cash'
  }
  const date = computed(() => (todayDraft.day === 'today' ? today.value : addDays(today.value, -1)))
  const editing = ref<Entry | null>(null)
  watch(date, () => (editing.value = null))

  const dayEntries = computed(() => entriesOn(entries.value, date.value))
  const dayTotal = computed(() => sumOf(dayEntries.value).total)

  const year = computed(() => yearOf(today.value))
  const month = computed(() => monthOf(today.value))
  const summary = computed(() => summarizeYear(entries.value, year.value))
  const monthTotal = computed(() => summary.value.months[month.value - 1]?.total ?? 0)

  async function pickDay(day: 'today' | 'yesterday' | 'other') {
    // Pressing the day already shown drops nothing, so there is nothing to ask.
    if (day === todayDraft.day) return
    if (day !== 'other') return await leaveScreen(() => (todayDraft.day = day))
    await openPart('month', 'calendar', () => {
      viewMonth.value = today.value.slice(0, 7)
      // The copying table, if that is where the person left off, has no calendar to pick from.
      monthMode.value = 'calendar'
      notify('ok', TODAY.pickDay)
    })
  }

  return { date, editing, dayEntries, dayTotal, month, year, summary, monthTotal, pickDay }
}

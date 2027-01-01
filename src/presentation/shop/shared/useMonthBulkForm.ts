import { computed, reactive, watch, type ComputedRef } from 'vue'
import { ask, entries, recordMonthTotal, removeMonthTotal } from '../../../composition/shop'
import { monthBulkOf, type MonthBulk } from '../../../domain/revenue'
import { MONTH_BULK } from './monthBulk.texts'
import { holdWhile, mayDrop } from './unfinished'

export interface MonthBulkModel {
  typed: MonthBulk
  written: ComputedRef<number>
  mayClose: () => Promise<boolean>
  submit: () => void
  remove: () => Promise<void>
}

/** Typing one total for a whole month. `onSaved` runs once it is written or removed. */
export function useMonthBulkForm(props: { yearMonth: string }, onSaved: () => void): MonthBulkModel {
  const typed = reactive<MonthBulk>({ cash: 0, transfer: 0 })
  watch(
    () => props.yearMonth,
    (yearMonth) => Object.assign(typed, monthBulkOf(entries.value, yearMonth)),
    { immediate: true },
  )

  const inBook = computed(() => monthBulkOf(entries.value, props.yearMonth))
  /** What the book has for this month now; 0 when there is no whole-month total. */
  const written = computed(() => inBook.value.cash + inBook.value.transfer)

  /** Amounts typed here that the book does not have yet. */
  const unsaved = () =>
    (['cash', 'transfer'] as const)
      .filter((method) => typed[method] !== inBook.value[method])
      .map((method) => typed[method])
      .filter((amount) => amount > 0)
  holdWhile(() => unsaved().length > 0)
  const mayClose = () => mayDrop(unsaved())

  function submit(): void {
    const total = typed.cash + typed.transfer
    const text = total > 0 ? MONTH_BULK.written(props.yearMonth, total) : MONTH_BULK.removed(props.yearMonth)
    if (recordMonthTotal(props.yearMonth, { ...typed }, text)) onSaved()
  }

  async function remove(): Promise<void> {
    if (!(await ask(MONTH_BULK.askRemove(props.yearMonth, written.value)))) return
    if (removeMonthTotal(props.yearMonth, MONTH_BULK.removed(props.yearMonth))) onSaved()
  }

  return { typed, written, mayClose, submit, remove }
}

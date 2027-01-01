import { computed, type ComputedRef } from 'vue'
import { ask, entries, removeMonthTotal, settings, today, updateSettings } from '../../../../composition/shop'
import {
  monthBulkOf,
  monthOf,
  monthProgress,
  notebookGap,
  notebookRows,
  notebookSum,
  type TypingUnit,
  type MonthProgress,
  type NotebookRow,
  type Totals,
} from '../../../../domain/revenue'
import { NOTEBOOK } from './notebook.texts'
import { useLeaveOnHide, useNotebookBoxes, type NotebookBoxes } from './useNotebookBoxes'

export interface NotebookGridModel {
  month: ComputedRef<number>
  rows: ComputedRef<NotebookRow[]>
  totals: ComputedRef<Totals>
  progress: ComputedRef<MonthProgress>
  gap: ComputedRef<number | null>
  bulkTotal: ComputedRef<number>
  boxes: NotebookBoxes
  setUnit: (typingUnit: TypingUnit) => void
  dropBulk: () => Promise<void>
}

/** One month of the paper notebook being copied in: its days, its totals, and how it compares. */
export function useNotebookGrid(props: { yearMonth: string }): NotebookGridModel {
  const month = computed(() => monthOf(props.yearMonth))
  const rows = computed(() => notebookRows(entries.value, settings.daysOff, props.yearMonth, today.value))
  const totals = computed(() => notebookSum(rows.value, entries.value, props.yearMonth))
  const progress = computed(() => monthProgress(entries.value, settings.daysOff, props.yearMonth, today.value))
  const gap = computed(() => notebookGap(totals.value.total, settings.notebookTotals, props.yearMonth))
  const bulkTotal = computed(() => {
    const bulk = monthBulkOf(entries.value, props.yearMonth)
    return bulk.cash + bulk.transfer
  })

  const boxes = useNotebookBoxes(rows)
  useLeaveOnHide()

  function setUnit(typingUnit: TypingUnit): void {
    boxes.forget()
    updateSettings({ typingUnit })
  }

  async function dropBulk(): Promise<void> {
    if (await ask(NOTEBOOK.askDropBulk(bulkTotal.value))) removeMonthTotal(props.yearMonth, NOTEBOOK.bulkDropped)
  }

  return { month, rows, totals, progress, gap, bulkTotal, boxes, setUnit, dropBulk }
}

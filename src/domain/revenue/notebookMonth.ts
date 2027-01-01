import { weekdayIndex } from '../shared/dates'
import { calendarOf, monthBulkOf } from './calendar'
import { isClosedDay } from './daysOff'
import type { Entry } from './entry'
import { dayCell, type DayCell } from './notebook'
import type { Totals } from './summary'

// ----- A whole month of a paper notebook: its days, and the total the notebook itself gives -----

export interface NotebookRow {
  date: string
  day: number
  /** Monday = 0 ... Sunday = 6 */
  weekday: number
  /** Marked closed, with nothing written. */
  off: boolean
  cash: DayCell
  transfer: DayCell
  total: number
}

/** One row per day of the month up to `today`. */
export function notebookRows(entries: Entry[], daysOff: string[], yearMonth: string, today: string): NotebookRow[] {
  return calendarOf(entries, yearMonth)
    .filter((day) => day.date <= today)
    .map((day) => ({
      date: day.date,
      day: day.day,
      weekday: weekdayIndex(day.date),
      off: isClosedDay(day, daysOff),
      cash: dayCell(entries, day.date, 'cash'),
      transfer: dayCell(entries, day.date, 'transfer'),
      total: day.total,
    }))
}

/** What the rows add up to, with the month's whole-month total. Days still to come have no row and do not count. */
export function notebookSum(rows: NotebookRow[], entries: Entry[], yearMonth: string): Totals {
  const { cash, transfer } = rows.reduce(
    (sum, row) => ({ cash: sum.cash + row.cash.amount, transfer: sum.transfer + row.transfer.amount }),
    monthBulkOf(entries, yearMonth),
  )
  return { cash, transfer, total: cash + transfer }
}

/** How far the book is from the total written in the notebook; null when none was typed in. */
export function notebookGap(total: number, notebookTotals: Record<string, number>, yearMonth: string): number | null {
  const written = notebookTotals[yearMonth]
  return written ? total - written : null
}

/** What the book says next to the notebook; 'more' when the book has more. */
export type NotebookMatch = 'same' | 'more' | 'less'

export function notebookMatch(gap: number): NotebookMatch {
  if (gap === 0) return 'same'
  return gap > 0 ? 'more' : 'less'
}

/** Keeps the notebook's own total of a month; 0 takes it away. */
export function setNotebookTotal(
  notebookTotals: Record<string, number>,
  yearMonth: string,
  amount: number,
): Record<string, number> {
  const totals = { ...notebookTotals }
  if (amount > 0) totals[yearMonth] = amount
  else delete totals[yearMonth]
  return totals
}

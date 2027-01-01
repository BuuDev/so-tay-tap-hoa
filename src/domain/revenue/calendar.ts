import { daysInMonth, monthEnd } from '../shared/dates'
import type { Entry, PaymentMethod } from './entry'

export interface CalendarDay {
  date: string
  day: number
  total: number
  count: number
}

/** One cell per calendar day of the month, with what was sold that day. Whole-month totals are left out. */
export function calendarOf(entries: Entry[], yearMonth: string): CalendarDay[] {
  const [year, month] = yearMonth.split('-').map(Number) as [number, number]
  const days: CalendarDay[] = Array.from({ length: daysInMonth(year, month) }, (_, i) => ({
    date: `${yearMonth}-${String(i + 1).padStart(2, '0')}`,
    day: i + 1,
    total: 0,
    count: 0,
  }))
  for (const entry of entries) {
    if (entry.scope === 'month' || !entry.date.startsWith(`${yearMonth}-`)) continue
    const cell = days[Number(entry.date.slice(8, 10)) - 1]
    if (!cell) continue
    cell.total += entry.amount
    cell.count += 1
  }
  return days
}

export interface MonthBulk {
  cash: number
  transfer: number
}

const bulkId = (yearMonth: string, method: PaymentMethod) => `thang-${yearMonth}-${method}`

/** The whole-month total typed in for a month, 0 where there is none. */
export function monthBulkOf(entries: Entry[], yearMonth: string): MonthBulk {
  const bulk: MonthBulk = { cash: 0, transfer: 0 }
  for (const entry of entries) {
    if (entry.scope === 'month' && entry.date.startsWith(`${yearMonth}-`)) bulk[entry.method] += entry.amount
  }
  return bulk
}

/** Replaces the whole-month total of a month; an amount of 0 removes that line. Daily entries are untouched. */
export function setMonthBulk(entries: Entry[], yearMonth: string, bulk: MonthBulk): Entry[] {
  const kept = entries.filter((e) => !(e.scope === 'month' && e.date.startsWith(`${yearMonth}-`)))
  const [year, month] = yearMonth.split('-')
  for (const method of ['cash', 'transfer'] as const) {
    if (bulk[method] <= 0) continue
    kept.push({
      id: bulkId(yearMonth, method),
      date: monthEnd(yearMonth),
      amount: bulk[method],
      method,
      note: `Tổng cả tháng ${Number(month)}/${year}`,
      scope: 'month',
    })
  }
  return kept
}

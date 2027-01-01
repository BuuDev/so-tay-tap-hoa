import type { Entry } from './entry'

export interface Totals {
  cash: number
  transfer: number
  total: number
}

export interface MonthTotal extends Totals {
  month: number
}

export interface YearSummary {
  year: number
  months: MonthTotal[]
  /** Totals of quarter 1..4. */
  quarters: number[]
  cash: number
  transfer: number
  total: number
}

export interface DayGroup {
  date: string
  total: number
  entries: Entry[]
}

/** Cash, transfer and both together of the entries given. */
export function sumOf(entries: Entry[]): Totals {
  const sum: Totals = { cash: 0, transfer: 0, total: 0 }
  for (const entry of entries) {
    sum[entry.method] += entry.amount
    sum.total += entry.amount
  }
  return sum
}

/** Everything of one month ("YYYY-MM"), its whole-month total included. */
export function monthTotals(entries: Entry[], yearMonth: string): Totals {
  return sumOf(entries.filter((entry) => entry.date.startsWith(`${yearMonth}-`)))
}

/** The month that brought in the most; the first of them when several did. */
export function bestMonth(summary: YearSummary): MonthTotal {
  return summary.months.reduce((a, b) => (b.total > a.total ? b : a))
}

export function summarizeYear(entries: Entry[], year: number): YearSummary {
  const months: MonthTotal[] = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    cash: 0,
    transfer: 0,
    total: 0,
  }))
  for (const entry of entries) {
    if (Number(entry.date.slice(0, 4)) !== year) continue
    const month = months[Number(entry.date.slice(5, 7)) - 1]
    if (!month) continue
    month[entry.method] += entry.amount
    month.total += entry.amount
  }
  const sum = (list: MonthTotal[], key: 'cash' | 'transfer' | 'total') => list.reduce((acc, m) => acc + m[key], 0)
  return {
    year,
    months,
    quarters: [0, 1, 2, 3].map((q) => sum(months.slice(q * 3, q * 3 + 3), 'total')),
    cash: sum(months, 'cash'),
    transfer: sum(months, 'transfer'),
    total: sum(months, 'total'),
  }
}

/** Entries of one month ("YYYY-MM"), newest day first, each day with its own total. */
export function groupByDay(entries: Entry[], yearMonth: string): DayGroup[] {
  const groups = new Map<string, DayGroup>()
  for (const entry of entries) {
    if (!entry.date.startsWith(`${yearMonth}-`)) continue
    let group = groups.get(entry.date)
    if (!group) {
      group = { date: entry.date, total: 0, entries: [] }
      groups.set(entry.date, group)
    }
    group.total += entry.amount
    group.entries.push(entry)
  }
  return [...groups.values()].sort((a, b) => b.date.localeCompare(a.date))
}

/** Months (1..12) of the year with no revenue at all, up to `untilMonth` inclusive. */
export function emptyMonths(summary: YearSummary, untilMonth = 12): number[] {
  return summary.months.filter((m) => m.total === 0 && m.month <= untilMonth).map((m) => m.month)
}

/** Every year that has data, plus the current one, newest first. */
export function yearsOf(entries: Entry[], currentYear: number): number[] {
  const years = new Set<number>([currentYear])
  for (const entry of entries) years.add(Number(entry.date.slice(0, 4)))
  return [...years].sort((a, b) => b - a)
}

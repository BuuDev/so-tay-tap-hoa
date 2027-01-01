// Adding entries up: any list, one month, and the best month of a year.
import { describe, expect, it } from 'vitest'
import type { Entry } from './entry'
import { bestMonth, monthTotals, sumOf, summarizeYear } from './summary'

let count = 0
const entry = (date: string, amount: number, over: Partial<Entry> = {}): Entry => ({
  id: `e${++count}`,
  date,
  amount,
  method: 'cash',
  note: '',
  ...over,
})

describe('sumOf', () => {
  it('adds cash and transfer apart and together', () => {
    const list = [entry('2026-03-01', 1), entry('2025-01-01', 20), entry('2026-03-01', 300, { method: 'transfer' })]
    expect(sumOf(list)).toEqual({ cash: 21, transfer: 300, total: 321 })
  })
  it('is 0 for no entries', () => {
    expect(sumOf([])).toEqual({ cash: 0, transfer: 0, total: 0 })
  })
})

describe('monthTotals', () => {
  it('covers the first to the last day and the whole-month total, and no other month', () => {
    const list = [
      entry('2026-03-01', 1),
      entry('2026-03-31', 20, { method: 'transfer' }),
      entry('2026-03-31', 300, { scope: 'month' }),
      entry('2026-02-28', 4_000),
      entry('2026-04-01', 50_000),
      entry('2025-03-15', 600_000),
    ]
    expect(monthTotals(list, '2026-03')).toEqual({ cash: 301, transfer: 20, total: 321 })
  })
  it('is 0 for a month with nothing', () => {
    expect(monthTotals([entry('2026-03-01', 1)], '2026-04')).toEqual({ cash: 0, transfer: 0, total: 0 })
  })
})

describe('bestMonth', () => {
  const best = (...list: Entry[]) => bestMonth(summarizeYear(list, 2026))

  it('goes by cash and transfer together', () => {
    const list = [entry('2026-02-01', 90), entry('2026-11-01', 50), entry('2026-11-02', 50, { method: 'transfer' })]
    expect(best(...list)).toMatchObject({ month: 11, total: 100 })
  })
  it('is the first of those that are equal', () => {
    expect(best(entry('2026-12-01', 70), entry('2026-05-01', 70), entry('2026-01-01', 1))).toMatchObject({ month: 5 })
  })
  it('does not look at other years', () => {
    expect(best(entry('2025-07-01', 999), entry('2026-12-31', 1))).toMatchObject({ month: 12, total: 1 })
  })
})

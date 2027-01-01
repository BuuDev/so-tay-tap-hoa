import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  calendarOf,
  daysInMonth,
  displayDate,
  emptyMonths,
  isEntry,
  ledgerRows,
  longDate,
  monthBulkOf,
  monthEnd,
  setMonthBulk,
  summarizeYear,
  weekdayIndex,
  type Entry,
} from './index'

const entry = (over: Partial<Entry>): Entry => ({
  id: 'a',
  date: '2026-01-15',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})

const bulk = (over: Partial<Entry>): Entry => entry({ date: '2026-03-31', scope: 'month', ...over })

describe('AC-B isEntry scope', () => {
  it('accepts no scope, an undefined scope and "month"', () => {
    expect(isEntry(entry({}))).toBe(true)
    expect(isEntry({ ...entry({}), scope: undefined })).toBe(true)
    expect(isEntry(bulk({}))).toBe(true)
  })
  it.each(['week', 'year', '', null, 1, true])('rejects scope %j', (scope) => {
    expect(isEntry({ ...entry({}), scope })).toBe(false)
  })
})

describe('AC-B daysInMonth / monthEnd', () => {
  it.each([
    [2026, 1, 31],
    [2026, 2, 28],
    [2028, 2, 29],
    [2026, 4, 30],
    [2026, 12, 31],
  ])('daysInMonth(%d, %d) = %d', (year, month, days) => {
    expect(daysInMonth(year, month)).toBe(days)
  })
  it.each([
    ['2026-02', '2026-02-28'],
    ['2028-02', '2028-02-29'],
    ['2026-04', '2026-04-30'],
    ['2026-12', '2026-12-31'],
  ])('monthEnd(%s) = %s', (month, end) => {
    expect(monthEnd(month)).toBe(end)
  })
})

describe('AC-B calendarOf', () => {
  it('has one element per day, in order, all at 0 without entries', () => {
    const days = calendarOf([], '2026-02')
    expect(days).toHaveLength(28)
    expect(days[0]).toEqual({ date: '2026-02-01', day: 1, total: 0, count: 0 })
    expect(days[27]).toEqual({ date: '2026-02-28', day: 28, total: 0, count: 0 })
    expect(days.map((d) => d.day)).toEqual(Array.from({ length: 28 }, (_, i) => i + 1))
  })
  it('has 29 days in a leap February', () => {
    expect(calendarOf([], '2028-02')).toHaveLength(29)
  })
  it('sums total and count per day, ignoring month totals and other months', () => {
    const days = calendarOf(
      [
        entry({ id: '1', date: '2026-03-01', amount: 100 }),
        entry({ id: '2', date: '2026-03-01', amount: 50, method: 'transfer' }),
        entry({ id: '3', date: '2026-03-31', amount: 7 }),
        bulk({ id: '4', amount: 999_000 }),
        entry({ id: '5', date: '2026-04-01', amount: 500 }),
        entry({ id: '6', date: '2025-03-01', amount: 500 }),
      ],
      '2026-03',
    )
    expect(days).toHaveLength(31)
    expect(days[0]).toEqual({ date: '2026-03-01', day: 1, total: 150, count: 2 })
    expect(days[30]).toEqual({ date: '2026-03-31', day: 31, total: 7, count: 1 })
    expect(days.reduce((sum, d) => sum + d.total, 0)).toBe(157)
    expect(days.reduce((sum, d) => sum + d.count, 0)).toBe(3)
  })
})

describe('AC-B weekdayIndex', () => {
  it.each([
    ['2027-01-04', 0],
    ['2027-01-01', 4],
    ['2027-01-02', 5],
    ['2026-03-01', 6],
  ])('%s -> %d', (date, index) => {
    expect(weekdayIndex(date)).toBe(index)
  })
})

describe('AC-B monthBulkOf', () => {
  it('is 0 / 0 with no entries', () => {
    expect(monthBulkOf([], '2026-03')).toEqual({ cash: 0, transfer: 0 })
  })
  it('is 0 / 0 when the month only has daily entries', () => {
    expect(monthBulkOf([entry({ date: '2026-03-31' })], '2026-03')).toEqual({ cash: 0, transfer: 0 })
  })
  it('sums only the month totals of that month, by method', () => {
    const list = [
      bulk({ id: '1', amount: 100 }),
      bulk({ id: '2', amount: 20 }),
      bulk({ id: '3', amount: 3, method: 'transfer' }),
      bulk({ id: '4', date: '2026-04-30', amount: 999 }),
      bulk({ id: '5', date: '2025-03-31', amount: 999 }),
      entry({ id: '6', date: '2026-03-10', amount: 999 }),
    ]
    expect(monthBulkOf(list, '2026-03')).toEqual({ cash: 120, transfer: 3 })
  })
})

describe('AC-B setMonthBulk', () => {
  const kept = [
    entry({ id: 'daily', date: '2026-03-31', amount: 10 }),
    bulk({ id: 'april', date: '2026-04-30', amount: 40 }),
    bulk({ id: 'lastYear', date: '2025-03-31', amount: 50 }),
  ]
  const before = [...kept, bulk({ id: 'old', amount: 999 })]
  const added = (list: Entry[]) => list.filter((e) => !kept.some((k) => k.id === e.id))

  it('replaces the old month totals with one entry per method dated at month end', () => {
    const next = setMonthBulk(before, '2026-03', { cash: 500, transfer: 300 })
    expect(next.some((e) => e.id === 'old')).toBe(false)
    expect(next).toEqual(expect.arrayContaining(kept))
    const fresh = added(next)
    expect(fresh.map((e) => [e.date, e.scope, e.method, e.amount]).sort()).toEqual([
      ['2026-03-31', 'month', 'cash', 500],
      ['2026-03-31', 'month', 'transfer', 300],
    ])
    expect(fresh.every((e) => isEntry(e))).toBe(true)
    expect(new Set(next.map((e) => e.id)).size).toBe(next.length)
  })
  it('does not add a line for a 0', () => {
    const next = setMonthBulk(before, '2026-03', { cash: 0, transfer: 1 })
    expect(added(next).map((e) => [e.method, e.amount])).toEqual([['transfer', 1]])
  })
  it('removes the month totals when both are 0', () => {
    const next = setMonthBulk(before, '2026-03', { cash: 0, transfer: 0 })
    expect(next).toHaveLength(kept.length)
    expect(next).toEqual(expect.arrayContaining(kept))
  })
  it('works on an empty list, using the leap day', () => {
    const next = setMonthBulk([], '2028-02', { cash: 1, transfer: 0 })
    expect(next).toHaveLength(1)
    expect(next[0]).toMatchObject({ date: '2028-02-29', scope: 'month', method: 'cash', amount: 1 })
  })
  it('does not accumulate when called again', () => {
    const once = setMonthBulk(before, '2026-03', { cash: 500, transfer: 300 })
    const twice = setMonthBulk(once, '2026-03', { cash: 200, transfer: 0 })
    expect(monthBulkOf(twice, '2026-03')).toEqual({ cash: 200, transfer: 0 })
  })
  it('does not modify the input array', () => {
    const input = before.map((e) => ({ ...e }))
    const snapshot = input.map((e) => ({ ...e }))
    setMonthBulk(input, '2026-03', { cash: 1, transfer: 2 })
    expect(input).toEqual(snapshot)
  })
  it('is counted by summarizeYear in the right month and method', () => {
    const summary = summarizeYear(setMonthBulk([], '2026-03', { cash: 500, transfer: 300 }), 2026)
    expect(summary.months[2]).toEqual({ month: 3, cash: 500, transfer: 300, total: 800 })
    expect(summary.total).toBe(800)
  })
})

describe('AC-B emptyMonths', () => {
  const summary = summarizeYear(
    [entry({ id: '1', date: '2026-01-15' }), bulk({ id: '2' }), entry({ id: '3', date: '2026-12-31' })],
    2026,
  )
  it('lists the months with total 0, up to 12 by default', () => {
    expect(emptyMonths(summary)).toEqual([2, 4, 5, 6, 7, 8, 9, 10, 11])
  })
  it('stops at untilMonth, inclusive', () => {
    expect(emptyMonths(summary, 4)).toEqual([2, 4])
    expect(emptyMonths(summary, 1)).toEqual([])
  })
  it('lists all 12 months for a year with no data', () => {
    expect(emptyMonths(summarizeYear([], 2026))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  })
})

describe('AC-B ledgerRows', () => {
  const list = [
    bulk({ id: '1', amount: 1000 }),
    bulk({ id: '2', amount: 2000, method: 'transfer' }),
    entry({ id: '3', date: '2026-05-02', amount: 10 }),
    entry({ id: '4', date: '2026-01-15', amount: 100 }),
    entry({ id: '5', date: '2026-01-15', amount: 200 }),
    entry({ id: '6', date: '2026-01-15', amount: 50, method: 'transfer' }),
    entry({ id: '7', date: '2025-12-31', amount: 999 }),
    entry({ id: '8', date: '2027-01-01', amount: 999 }),
  ]
  const rows = ledgerRows(list, 2026)

  it('is empty without entries', () => {
    expect(ledgerRows([], 2026)).toEqual([])
  })
  it('merges each day + method into one row, oldest first, leaving other years out', () => {
    expect(rows.map((r) => r.date)).toEqual(['2026-01-15', '2026-01-15', '2026-03-31', '2026-03-31', '2026-05-02'])
    expect(rows.map((r) => r.amount).sort((a, b) => a - b)).toEqual([10, 50, 300, 1000, 2000])
  })
  it('adds up to the year total', () => {
    expect(rows.reduce((sum, r) => sum + r.amount, 0)).toBe(summarizeYear(list, 2026).total)
  })
  it.each([
    [300, 'trong ngày', 'tiền mặt'],
    [50, 'trong ngày', 'chuyển khoản'],
    [1000, 'cả tháng 3', 'tiền mặt'],
    [2000, 'cả tháng 3', 'chuyển khoản'],
  ])('describes the row of %d with "%s" and "%s"', (amount, kind, method) => {
    const description = rows.find((r) => r.amount === amount)?.description.toLowerCase()
    expect(description).toContain(kind)
    expect(description).toContain(method)
  })
  it('keeps a month total apart from a daily entry on the same date and method', () => {
    const both = ledgerRows([bulk({ id: '1', amount: 1000 }), entry({ id: '2', date: '2026-03-31', amount: 5 })], 2026)
    expect(both.map((r) => r.amount).sort((a, b) => a - b)).toEqual([5, 1000])
  })
})

describe('AC-B dates', () => {
  it('displayDate shows dd/mm/yyyy', () => {
    expect(displayDate('2026-03-05')).toBe('05/03/2026')
    expect(displayDate('2026-12-31')).toBe('31/12/2026')
  })
  it('longDate names the weekday', () => {
    expect(longDate('2026-03-05')).toBe('Thứ năm, ngày 5 tháng 3')
    expect(longDate('2026-03-01')).toBe('Chủ nhật, ngày 1 tháng 3')
  })
  it.each([
    ['2027-01-01', -1, '2026-12-31'],
    ['2026-12-31', 1, '2027-01-01'],
    ['2026-02-28', 1, '2026-03-01'],
    ['2028-02-28', 1, '2028-02-29'],
    ['2026-03-05', 0, '2026-03-05'],
    ['2026-01-01', 365, '2027-01-01'],
  ])('addDays(%s, %d) = %s', (date, days, result) => {
    expect(addDays(date, days)).toBe(result)
  })
  it.each([
    ['2026-12', 1, '2027-01'],
    ['2027-01', -1, '2026-12'],
    ['2026-03', 0, '2026-03'],
    ['2026-03', 12, '2027-03'],
    ['2026-03', -15, '2024-12'],
  ])('addMonths(%s, %d) = %s', (month, months, result) => {
    expect(addMonths(month, months)).toBe(result)
  })
})

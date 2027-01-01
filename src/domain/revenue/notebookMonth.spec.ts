// The table for copying a paper notebook in: its rows, what they add up to, and how that compares with the notebook.
import { describe, expect, it } from 'vitest'
import type { Entry, PaymentMethod } from './entry'
import { notebookGap, notebookMatch, notebookRows, notebookSum, setNotebookTotal } from './notebookMonth'

const TODAY = '2026-03-10'
const MARCH = '2026-03'

let count = 0
const daily = (date: string, amount: number, method: PaymentMethod = 'cash'): Entry => ({
  id: `e${++count}`,
  date,
  amount,
  method,
  note: '',
})
const wholeMonth = (amount: number, method: PaymentMethod = 'cash', yearMonth = MARCH): Entry => ({
  ...daily(`${yearMonth}-28`, amount, method),
  id: `thang-${yearMonth}-${method}`,
  scope: 'month',
})
const sum = (entries: Entry[], today = TODAY) => notebookSum(notebookRows(entries, [], MARCH, today), entries, MARCH)

describe('the rows', () => {
  it('are the days of the month up to today, in order', () => {
    const rows = notebookRows([], [], MARCH, TODAY)
    expect(rows.map((r) => r.day)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(rows[0]).toMatchObject({ date: '2026-03-01', weekday: 6, total: 0, off: false })
    expect(rows.at(-1)).toMatchObject({ date: TODAY, weekday: 1 })
  })
  it.each([
    ['a past month of 31 days', '2026-01', TODAY, 31],
    ['a past February', '2026-02', TODAY, 28],
    ['a February of a leap year', '2028-02', '2028-03-01', 29],
    ['a month on its first day', MARCH, '2026-03-01', 1],
    ['a month on its last day', MARCH, '2026-03-31', 31],
    ['a month still to come', '2026-04', TODAY, 0],
  ])('number as many as the days gone by in %s', (_name, yearMonth, today, length) => {
    expect(notebookRows([], [], yearMonth, today)).toHaveLength(length)
  })
  it('hold what was written that day by method, without the whole-month total', () => {
    const entries = [
      daily('2026-03-02', 500_000),
      daily('2026-03-02', 300_000),
      daily('2026-03-02', 200_000, 'transfer'),
      daily('2026-02-02', 9_000_000),
      wholeMonth(7_000_000),
    ]
    const row = notebookRows(entries, [], MARCH, '2026-03-31')[1]
    expect(row).toMatchObject({ cash: { amount: 800_000 }, transfer: { amount: 200_000 }, total: 1_000_000 })
    expect(notebookRows(entries, [], MARCH, '2026-03-31')[27]?.total).toBe(0)
  })
  it('show a day as closed only while it has no money', () => {
    const rows = notebookRows([daily('2026-03-03', 1)], ['2026-03-03', '2026-03-04'], MARCH, TODAY)
    expect(rows.filter((r) => r.off).map((r) => r.date)).toEqual(['2026-03-04'])
  })
})

describe('"Cộng cả tháng" under the table', () => {
  it('leaves out the money of days still to come, and counts the whole-month total', () => {
    const entries = [
      daily('2026-03-01', 6_565_000),
      daily(TODAY, 4_000_000, 'transfer'),
      wholeMonth(30_000_000),
      daily('2026-03-11', 7_048_000),
      daily('2026-03-31', 10_000_000, 'transfer'),
    ]
    expect(sum(entries)).toEqual({ cash: 36_565_000, transfer: 4_000_000, total: 40_565_000 })
  })
  it('counts those days once they have come', () => {
    const entries = [daily('2026-03-01', 1_000), daily('2026-03-11', 200, 'transfer')]
    expect(sum(entries, '2026-03-11')).toEqual({ cash: 1_000, transfer: 200, total: 1_200 })
  })
  it('is the whole-month total alone when no day was written', () => {
    const entries = [wholeMonth(5_000_000), wholeMonth(2_000_000, 'transfer')]
    expect(sum(entries)).toEqual({ cash: 5_000_000, transfer: 2_000_000, total: 7_000_000 })
  })
  it('takes nothing from other months', () => {
    expect(sum([wholeMonth(1, 'cash', '2026-02'), wholeMonth(2, 'cash', '2025-03'), daily('2025-03-05', 4)])).toEqual({
      cash: 0,
      transfer: 0,
      total: 0,
    })
  })
})

describe('the gap with the total of the paper notebook', () => {
  it.each([
    ['0 when they match', 5_000_000, 0],
    ['below 0 when the table has less', 4_430_500, -569_500],
    ['above 0 when the table has more', 5_569_500, 569_500],
    ['below 0 when nothing was copied in yet', 0, -5_000_000],
  ])('is %s', (_name, total, gap) => {
    expect(notebookGap(total, { [MARCH]: 5_000_000, '2026-02': 1 }, MARCH)).toBe(gap)
  })
  it('is null when that month has no total', () => {
    expect(notebookGap(5_000_000, {}, MARCH)).toBeNull()
    expect(notebookGap(5_000_000, { '2026-02': 5_000_000 }, MARCH)).toBeNull()
  })
})

describe('the book next to the notebook', () => {
  it.each([
    ['same', 5_000_000],
    ['more', 5_000_001],
    ['more', 9_000_000],
    ['less', 4_999_999],
    ['less', 0],
  ])('has %s with %i against 5.000.000', (match, total) => {
    const gap = notebookGap(total, { [MARCH]: 5_000_000 }, MARCH)
    expect(gap === null ? null : notebookMatch(gap)).toBe(match)
  })
})

describe('keeping the total of the paper notebook', () => {
  const kept = Object.freeze({ '2026-02': 7, [MARCH]: 5 })

  it('adds or replaces that of one month', () => {
    expect(setNotebookTotal({ '2026-02': 7 }, MARCH, 1)).toEqual({ '2026-02': 7, [MARCH]: 1 })
    expect(setNotebookTotal(kept, MARCH, 9)).toEqual({ '2026-02': 7, [MARCH]: 9 })
  })
  it('takes it away at 0', () => {
    expect(setNotebookTotal(kept, MARCH, 0)).toEqual({ '2026-02': 7 })
    expect(setNotebookTotal({}, MARCH, 0)).toEqual({})
  })
  it('leaves the list it was given as it was', () => {
    setNotebookTotal(kept, MARCH, 0)
    expect(kept).toEqual({ '2026-02': 7, [MARCH]: 5 })
  })
})

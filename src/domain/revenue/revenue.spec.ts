import { describe, expect, it } from 'vitest'
import {
  groupByDay,
  isEntry,
  mergeEntries,
  parseAmount,
  parseBackup,
  summarizeYear,
  toCsv,
  todayLocal,
  yearsOf,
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

describe('parseAmount', () => {
  it('keeps only the digits', () => {
    expect(parseAmount('1.250.000 đ')).toBe(1_250_000)
  })
  it('returns 0 for empty or non-numeric text', () => {
    expect(parseAmount('')).toBe(0)
    expect(parseAmount('abc')).toBe(0)
  })
  it('returns 0 for a number too large to be exact', () => {
    expect(parseAmount('99999999999999999999')).toBe(0)
  })
})

describe('todayLocal', () => {
  it('uses the local calendar day, zero-padded', () => {
    expect(todayLocal(new Date(2026, 2, 5, 23, 30))).toBe('2026-03-05')
  })
})

describe('summarizeYear', () => {
  const entries = [
    entry({ id: '1', date: '2026-01-15', amount: 100_000, method: 'cash' }),
    entry({ id: '2', date: '2026-01-20', amount: 50_000, method: 'transfer' }),
    entry({ id: '3', date: '2026-04-01', amount: 200_000, method: 'transfer' }),
    entry({ id: '4', date: '2026-12-31', amount: 10_000, method: 'cash' }),
    entry({ id: '5', date: '2025-12-31', amount: 999_000, method: 'cash' }),
  ]
  const summary = summarizeYear(entries, 2026)

  it('splits each month by payment method', () => {
    expect(summary.months[0]).toEqual({ month: 1, cash: 100_000, transfer: 50_000, total: 150_000 })
    expect(summary.months[3]).toEqual({ month: 4, cash: 0, transfer: 200_000, total: 200_000 })
  })
  it('always returns 12 months, empty ones at 0', () => {
    expect(summary.months).toHaveLength(12)
    expect(summary.months[1]?.total).toBe(0)
  })
  it('totals quarters and the year, leaving other years out', () => {
    expect(summary.quarters).toEqual([150_000, 200_000, 0, 10_000])
    expect(summary.cash).toBe(110_000)
    expect(summary.transfer).toBe(250_000)
    expect(summary.total).toBe(360_000)
  })
})

describe('groupByDay', () => {
  it('keeps one month, newest day first, with a total per day', () => {
    const groups = groupByDay(
      [
        entry({ id: '1', date: '2026-01-15', amount: 100 }),
        entry({ id: '2', date: '2026-01-20', amount: 50 }),
        entry({ id: '3', date: '2026-01-15', amount: 25 }),
        entry({ id: '4', date: '2026-02-01', amount: 999 }),
      ],
      '2026-01',
    )
    expect(groups.map((g) => [g.date, g.total, g.entries.length])).toEqual([
      ['2026-01-20', 50, 1],
      ['2026-01-15', 125, 2],
    ])
  })
})

describe('yearsOf', () => {
  it('lists years with data plus the current year, newest first', () => {
    expect(yearsOf([entry({ date: '2024-05-01' })], 2026)).toEqual([2026, 2024])
  })
})

describe('toCsv', () => {
  const csv = toCsv(
    [
      entry({ id: '1', date: '2026-03-02', amount: 70_000, note: 'bán sỉ, "khách quen"' }),
      entry({ id: '2', date: '2026-03-01', amount: 30_000, method: 'transfer', note: '=1+1' }),
      entry({ id: '3', date: '2025-03-01', amount: 1 }),
    ],
    2026,
  )
  it('starts with a BOM so Excel reads UTF-8', () => {
    expect(csv.startsWith('\uFEFF')).toBe(true)
  })
  it('has the month and year totals', () => {
    expect(csv).toContain('Tháng 3,70000,30000,100000')
    expect(csv).toContain('Cả năm,70000,30000,100000')
  })
  it('lists the entries of that year oldest first, quoting and defusing formulas', () => {
    const lines = csv.split('\r\n')
    const start = lines.indexOf('Ngày,Số tiền,Hình thức,Ghi chú')
    expect(lines.slice(start + 1)).toEqual([
      "2026-03-01,30000,Chuyển khoản,'=1+1",
      '2026-03-02,70000,Tiền mặt,"bán sỉ, ""khách quen"""',
    ])
  })
})

describe('isEntry / parseBackup', () => {
  it('rejects a zero, negative or fractional amount and a bad date', () => {
    expect(isEntry(entry({ amount: 0 }))).toBe(false)
    expect(isEntry(entry({ amount: -5 }))).toBe(false)
    expect(isEntry(entry({ amount: 1.5 }))).toBe(false)
    expect(isEntry(entry({ date: '15/01/2026' }))).toBe(false)
    expect(isEntry(entry({}))).toBe(true)
  })
  it('reads both a bare list and the { entries } wrapper', () => {
    const list = [entry({})]
    expect(parseBackup(JSON.stringify(list))).toEqual(list)
    expect(parseBackup(JSON.stringify({ entries: list }))).toEqual(list)
  })
  it('throws on a file that is not a backup or holds a bad row', () => {
    expect(() => parseBackup('{"foo":1}')).toThrow()
    expect(() => parseBackup(JSON.stringify([entry({}), { id: 'x' }]))).toThrow(
      expect.objectContaining({ problem: 'bad-entry', position: 2 }),
    )
  })
})

describe('mergeEntries', () => {
  it('adds new entries and replaces one with the same id', () => {
    const merged = mergeEntries(
      [entry({ id: '1', amount: 1 }), entry({ id: '2', amount: 2 })],
      [entry({ id: '2', amount: 20 }), entry({ id: '3', amount: 3 })],
    )
    expect(merged.map((e) => [e.id, e.amount])).toEqual([
      ['1', 1],
      ['2', 20],
      ['3', 3],
    ])
  })
})

import { describe, expect, it } from 'vitest'
import {
  calendarOf,
  dayCell,
  formatParts,
  isEntry,
  parseSum,
  setDayParts,
  summarizeYear,
  type Entry,
  type TypingUnit,
} from './index'

const entry = (over: Partial<Entry>): Entry => ({
  id: 'a',
  date: '2026-03-05',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})

describe('AC-H parseSum, unit 1000', () => {
  it.each<[string, number[]]>([
    ['1250', [1_250_000]],
    ['500+300+1200', [500_000, 300_000, 1_200_000]],
    ['1.250', [1_250_000]],
    ['1 250', [1_250_000]],
    ['12,5', [12_500]],
    ['0,001', [1]],
    ['1250,125', [1_250_125]],
    [' 500 + 300 ', [500_000, 300_000]],
    ['500+0', [500_000]],
    ['500+', [500_000]],
    ['+500', [500_000]],
    ['0', []],
    ['', []],
    ['   ', []],
  ])('reads %j', (text, parts) => {
    expect(parseSum(text, 1000)).toEqual(parts)
  })
  it.each(['abc', '500+abc', '12,5,5', '-500', '500-300', '500*2', '1,2345'])('returns null for %j', (text) => {
    expect(parseSum(text, 1000)).toBeNull()
  })
})

describe('AC-H parseSum, unit 1', () => {
  it.each<[string, number[]]>([
    ['1250000', [1_250_000]],
    ['1.250.000', [1_250_000]],
    ['1 250 000', [1_250_000]],
    ['500000+300000', [500_000, 300_000]],
    ['1', [1]],
    ['500000+0', [500_000]],
    ['500000+', [500_000]],
    ['+500000', [500_000]],
    ['0', []],
    ['', []],
    ['  ', []],
  ])('reads %j', (text, parts) => {
    expect(parseSum(text, 1)).toEqual(parts)
  })
  it.each(['12,5', 'abc', '-500', '500-300'])('returns null for %j', (text) => {
    expect(parseSum(text, 1)).toBeNull()
  })
})

describe('AC-H formatParts', () => {
  it.each<[number[], TypingUnit, string]>([
    [[500_000, 1_250_500], 1000, '500+1250,5'],
    [[1_250_000], 1, '1250000'],
    [[], 1, ''],
    [[], 1000, ''],
  ])('formats %j with unit %d', (parts, unit, text) => {
    expect(formatParts(parts, unit)).toBe(text)
  })
  it.each<TypingUnit>([1, 1000])('round-trips with unit %d', (unit) => {
    for (const parts of [[], [1], [999], [1000], [1_000_001], [500_000, 300_000, 1_200_000], [999_999_999_999]]) {
      expect(parseSum(formatParts(parts, unit), unit)).toEqual(parts)
    }
  })
})

const others = [
  entry({ id: 'otherDay', date: '2026-03-06', amount: 11 }),
  entry({ id: 'otherMethod', method: 'transfer', amount: 22 }),
  entry({ id: 'bulk', date: '2026-03-31', scope: 'month', amount: 33 }),
  entry({ id: 'lastYear', date: '2025-03-05', amount: 44 }),
]

describe('AC-H dayCell', () => {
  it('is empty with no entries', () => {
    expect(dayCell([], '2026-03-05', 'cash')).toEqual({ amount: 0, parts: [] })
  })
  it('ignores other days, other methods and month totals', () => {
    expect(dayCell(others, '2026-03-05', 'cash')).toEqual({ amount: 0, parts: [] })
    expect(dayCell(others, '2026-03-31', 'cash')).toEqual({ amount: 0, parts: [] })
  })
  it('sums separate entries and lists each one', () => {
    const cell = dayCell(
      [...others, entry({ id: '1', amount: 500 }), entry({ id: '2', amount: 300 })],
      '2026-03-05',
      'cash',
    )
    expect(cell.amount).toBe(800)
    expect([...cell.parts].sort((a, b) => a - b)).toEqual([300, 500])
  })
})

describe('AC-H setDayParts', () => {
  const before = [...others, entry({ id: 'old1', amount: 1 }), entry({ id: 'old2', amount: 2 })]
  const parts = [500_000, 300_000, 1_200_000]

  it('replaces the old entries of the cell with one entry, keeping the rest', () => {
    const next = setDayParts(before, '2026-03-05', 'cash', parts)
    expect(next).toHaveLength(others.length + 1)
    expect(next).toEqual(expect.arrayContaining(others))
    const added = next.filter((e) => !others.some((o) => o.id === e.id))
    expect(added).toHaveLength(1)
    expect(added[0]).toMatchObject({ date: '2026-03-05', method: 'cash', amount: 2_000_000 })
    expect(added[0]?.scope).toBeUndefined()
    expect(isEntry(added[0])).toBe(true)
    expect(new Set(next.map((e) => e.id)).size).toBe(next.length)
  })
  it('keeps the typed numbers in order', () => {
    const next = setDayParts([], '2026-03-05', 'cash', parts)
    expect(dayCell(next, '2026-03-05', 'cash')).toEqual({ amount: 2_000_000, parts })
  })
  it('gives parts [n] for a single number', () => {
    const next = setDayParts([], '2026-03-05', 'transfer', [1])
    expect(dayCell(next, '2026-03-05', 'transfer')).toEqual({ amount: 1, parts: [1] })
  })
  it('replaces instead of accumulating', () => {
    const next = setDayParts(setDayParts([], '2026-03-05', 'cash', parts), '2026-03-05', 'cash', [7, 8])
    expect(next).toHaveLength(1)
    expect(dayCell(next, '2026-03-05', 'cash')).toEqual({ amount: 15, parts: [7, 8] })
  })
  it('clears the cell for empty parts', () => {
    const next = setDayParts(before, '2026-03-05', 'cash', [])
    expect(next).toHaveLength(others.length)
    expect(next).toEqual(expect.arrayContaining(others))
    expect(setDayParts([], '2026-03-05', 'cash', [])).toEqual([])
  })
  it('does not modify the input', () => {
    const input = before.map((e) => ({ ...e }))
    const snapshot = before.map((e) => ({ ...e }))
    setDayParts(input, '2026-03-05', 'cash', parts)
    setDayParts(input, '2026-03-05', 'cash', [])
    expect(input).toEqual(snapshot)
  })
  it('is counted by summarizeYear and calendarOf', () => {
    const next = setDayParts([], '2026-03-05', 'cash', parts)
    expect(summarizeYear(next, 2026).months[2]).toEqual({ month: 3, cash: 2_000_000, transfer: 0, total: 2_000_000 })
    expect(calendarOf(next, '2026-03')[4]).toMatchObject({ total: 2_000_000, count: 1 })
  })
})

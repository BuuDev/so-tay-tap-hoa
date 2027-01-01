import { describe, expect, it } from 'vitest'
import { calendarOf } from './calendar'
import { isClosedDay, monthProgress } from './daysOff'
import type { Entry } from './entry'

const DAY = '2026-03-02'
const entry = (over: Partial<Entry> = {}): Entry => ({
  id: 'a',
  date: DAY,
  amount: 1,
  method: 'transfer',
  note: '',
  ...over,
})
const dayOf = (entries: Entry[], date = DAY) => {
  const day = calendarOf(entries, date.slice(0, 7)).find((d) => d.date === date)
  if (!day) throw new Error(`No day ${date}`)
  return day
}

describe('isClosedDay', () => {
  it('is true for a marked day with nothing written', () => {
    expect(isClosedDay(dayOf([]), [DAY])).toBe(true)
  })
  it('is false for a marked day with money, even the smallest amount', () => {
    expect(isClosedDay(dayOf([entry()]), [DAY])).toBe(false)
  })
  it.each([
    ['nothing is marked', []],
    ['only the days around it are marked', ['2026-03-01', '2026-03-03', '2025-03-02']],
  ])('is false for an empty day when %s', (_name, daysOff) => {
    expect(isClosedDay(dayOf([]), daysOff)).toBe(false)
  })
  it('stays true when the only money is a whole-month total dated that day', () => {
    const end = '2026-03-31'
    expect(isClosedDay(dayOf([entry({ date: end, scope: 'month' })], end), [end])).toBe(true)
  })
  it('agrees with the count of the month: a marked day with money is written, not closed', () => {
    expect(monthProgress([entry()], ['2026-03-01', DAY], '2026-03', DAY)).toEqual({
      passed: 2,
      written: 1,
      off: 1,
      missing: [],
    })
  })
})

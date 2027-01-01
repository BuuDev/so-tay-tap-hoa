import { afterEach, describe, expect, it, vi } from 'vitest'
import { dayOfMonth, displayDateTime, monthOf, yearMonthOf, yearOf } from './dates'

afterEach(() => vi.unstubAllEnvs())

describe('displayDateTime', () => {
  it.each([
    ['2027-03-05T13:30:00Z', '05/03/2027 20:30'],
    ['2027-01-02T01:05:09.123Z', '02/01/2027 08:05'],
    // Past midnight in Vietnam while the day, the month and the year are still the old ones in UTC.
    ['2026-12-31T17:00:00Z', '01/01/2027 00:00'],
    ['2026-12-31T16:59:59Z', '31/12/2026 23:59'],
    ['2027-03-05T20:30:00+07:00', '05/03/2027 20:30'],
    ['2027-03-05T13:30:00.123456+00:00', '05/03/2027 20:30'],
  ])('shows %s on a clock in Vietnam as %s', (at, shown) => {
    vi.stubEnv('TZ', 'Asia/Ho_Chi_Minh')
    expect(displayDateTime(at)).toBe(shown)
  })
  it('follows the clock of the device', () => {
    vi.stubEnv('TZ', 'UTC')
    expect(displayDateTime('2027-03-05T13:30:00Z')).toBe('05/03/2027 13:30')
  })
})

describe('dayOfMonth', () => {
  it.each([
    ['2026-03-05', 'Thứ năm, ngày 5'],
    ['2026-12-30', 'Thứ tư, ngày 30'],
    ['2026-03-01', 'Chủ nhật, ngày 1'],
    ['2028-02-29', 'Thứ ba, ngày 29'],
  ])('shows %s as "%s", without the month', (date, shown) => {
    expect(dayOfMonth(date)).toBe(shown)
  })
})

describe('the parts of a day', () => {
  it.each([
    ['2026-01-01', 2026, 1],
    ['2026-09-30', 2026, 9],
    ['2027-12-31', 2027, 12],
  ])('%s is in year %i, month %i', (date, year, month) => {
    expect(yearOf(date)).toBe(year)
    expect(monthOf(date)).toBe(month)
  })
  it('are read from a month too', () => {
    expect([yearOf('2026-03'), monthOf('2026-03')]).toEqual([2026, 3])
  })
  it.each([
    [2026, 3, '2026-03'],
    [2026, 1, '2026-01'],
    [2026, 10, '2026-10'],
    [2026, 12, '2026-12'],
  ])('year %i and month %i are stored as %s', (year, month, stored) => {
    expect(yearMonthOf(year, month)).toBe(stored)
  })
})

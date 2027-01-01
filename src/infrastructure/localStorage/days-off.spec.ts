// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { meansDayOff, monthProgress, setDayOff, type Entry } from '../../domain/revenue'
import { DEFAULT_SETTINGS, normalizeSettings } from '../../domain/settings/settings'
import { loadSettings, saveSettings } from './bookStorage'

const entry = (over: Partial<Entry>): Entry => ({
  id: 'a',
  date: '2026-03-01',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})

const march = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `2026-03-${String(from + i).padStart(2, '0')}`)

beforeEach(() => localStorage.clear())

describe('AC-L setDayOff', () => {
  it('adds a day to an empty list', () => {
    expect(setDayOff([], '2026-03-02', true)).toEqual(['2026-03-02'])
  })
  it('keeps the result sorted', () => {
    expect(setDayOff(['2026-03-05', '2026-03-09'], '2026-03-02', true)).toEqual([
      '2026-03-02',
      '2026-03-05',
      '2026-03-09',
    ])
  })
  it('removes a day, down to empty', () => {
    expect(setDayOff(['2026-03-02', '2026-03-05'], '2026-03-02', false)).toEqual(['2026-03-05'])
    expect(setDayOff(['2026-03-02'], '2026-03-02', false)).toEqual([])
  })
  it('changes nothing when adding an existing day or removing an absent one', () => {
    expect(setDayOff(['2026-03-02'], '2026-03-02', true)).toEqual(['2026-03-02'])
    expect(setDayOff(['2026-03-02'], '2026-03-03', false)).toEqual(['2026-03-02'])
    expect(setDayOff([], '2026-03-03', false)).toEqual([])
  })
  it('returns a new array and leaves the input alone', () => {
    const input = ['2026-03-05']
    const added = setDayOff(input, '2026-03-02', true)
    const same = setDayOff(input, '2026-03-05', true)
    const removed = setDayOff(input, '2026-03-05', false)
    expect(input).toEqual(['2026-03-05'])
    for (const result of [added, same, removed]) expect(result).not.toBe(input)
  })
})

describe('AC-L meansDayOff', () => {
  it.each(['n', 'N', 'nghi', 'nghỉ', 'Nghỉ', '  n  ', ' nghỉ '])('is true for %j', (text) => {
    expect(meansDayOff(text)).toBe(true)
  })
  it.each(['', '0', '500', 'no', 'abc', '   '])('is false for %j', (text) => {
    expect(meansDayOff(text)).toBe(false)
  })
})

describe('AC-L monthProgress', () => {
  it('lists every day of a past month as missing when nothing is there', () => {
    expect(monthProgress([], [], '2026-03', '2027-01-01')).toEqual({
      passed: 31,
      written: 0,
      off: 0,
      missing: march(1, 31),
    })
  })
  it('puts each day in one group, written winning over off', () => {
    const result = monthProgress(
      [
        entry({ id: '1', date: '2026-03-01' }),
        entry({ id: '2', date: '2026-03-01', method: 'transfer' }),
        entry({ id: '3', date: '2026-03-02', method: 'transfer' }),
        entry({ id: '4', date: '2026-04-03' }),
      ],
      ['2026-03-02', '2026-03-03', '2026-04-04', '2025-03-04'],
      '2026-03',
      '2027-01-01',
    )
    expect(result).toEqual({ passed: 31, written: 2, off: 1, missing: march(4, 31) })
  })
  it('does not count a month total as a written day', () => {
    const result = monthProgress(
      [entry({ date: '2026-03-31', scope: 'month' })],
      [],
      '2026-03',
      '2027-01-01',
    )
    expect(result).toMatchObject({ written: 0, passed: 31 })
    expect(result.missing).toContain('2026-03-31')
  })
  it('counts only up to today', () => {
    const result = monthProgress(
      [entry({ date: '2026-03-10' }), entry({ id: '2', date: '2026-03-11' })],
      ['2026-03-01', '2026-03-20'],
      '2026-03',
      '2026-03-10',
    )
    expect(result).toEqual({ passed: 10, written: 1, off: 1, missing: march(2, 9) })
  })
  it('counts one day on the first of the month', () => {
    expect(monthProgress([], [], '2026-03', '2026-03-01')).toEqual({
      passed: 1,
      written: 0,
      off: 0,
      missing: ['2026-03-01'],
    })
  })
  it('is all zero for a month after today', () => {
    expect(monthProgress([], ['2026-03-01'], '2026-03', '2026-02-28')).toEqual({
      passed: 0,
      written: 0,
      off: 0,
      missing: [],
    })
  })
  it('counts 29 days in a past leap February', () => {
    expect(monthProgress([], [], '2028-02', '2028-03-01').passed).toBe(29)
  })
})

describe('AC-L storage daysOff', () => {
  it('defaults to an empty list', () => {
    expect(DEFAULT_SETTINGS.daysOff).toEqual([])
  })
  it('drops bad items, removes duplicates and sorts', () => {
    const daysOff = [
      '2026-03-05',
      '2026-03-01',
      '2026-03-05',
      '2026-3-2',
      '03/03/2026',
      '2026-03',
      '2026-03-04T00:00',
      '',
      'abc',
      20260306,
      null,
    ]
    expect(normalizeSettings({ daysOff }).daysOff).toEqual(['2026-03-01', '2026-03-05'])
  })
  it.each([null, undefined, 'abc', 5, { a: 1 }])('is [] for %j', (daysOff) => {
    expect(normalizeSettings({ daysOff }).daysOff).toEqual([])
  })
  it('does not share the array with the defaults', () => {
    for (const data of [null, {}]) {
      normalizeSettings(data).daysOff.push('2026-03-01')
      expect(DEFAULT_SETTINGS.daysOff).toEqual([])
    }
  })
  it('round-trips through saveSettings / loadSettings', () => {
    saveSettings({ ...DEFAULT_SETTINGS, daysOff: ['2026-03-01', '2026-03-05'] })
    expect(loadSettings().daysOff).toEqual(['2026-03-01', '2026-03-05'])
  })
})

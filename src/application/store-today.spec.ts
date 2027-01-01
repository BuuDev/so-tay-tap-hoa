// R6: what the month and year screens show when the day changes while the app stays open.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { normalizeSettings } from '../domain/settings/settings'
import { todayLocal } from '../domain/shared/dates'
import { createStore } from './store'

const openAt = (...date: [number, number, number]) => {
  vi.setSystemTime(new Date(...date, 12))
  return createStore({
    entries: { load: () => [], save: () => {} },
    settings: { load: () => normalizeSettings(null), save: () => {} },
    clock: { now: () => new Date(), today: () => todayLocal(new Date()) },
  })
}
const moveTo = (store: ReturnType<typeof openAt>, ...date: [number, number, number]) => {
  vi.setSystemTime(new Date(...date, 12))
  store.refreshToday()
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
})
afterEach(() => vi.useRealTimers())

describe('R6 refreshToday', () => {
  it('moves to the new month when the current one was shown', () => {
    const store = openAt(2026, 2, 31)
    moveTo(store, 2026, 3, 1)
    expect(store.today.value).toBe('2026-04-01')
    expect(store.viewMonth.value).toBe('2026-04')
    expect(store.viewYear.value).toBe(2026)
  })
  it.each(['2026-02', '2025-03'])('stays on %s when that month was being looked at', (month) => {
    const store = openAt(2026, 2, 31)
    store.viewMonth.value = month
    moveTo(store, 2026, 3, 1)
    expect(store.viewMonth.value).toBe(month)
  })
  it('changes neither within a month', () => {
    const store = openAt(2026, 2, 30)
    moveTo(store, 2026, 2, 31)
    expect(store.today.value).toBe('2026-03-31')
    expect(store.viewMonth.value).toBe('2026-03')
    expect(store.viewYear.value).toBe(2026)
  })
  it('moves both at new year', () => {
    const store = openAt(2026, 11, 31)
    moveTo(store, 2027, 0, 1)
    expect(store.viewMonth.value).toBe('2027-01')
    expect(store.viewYear.value).toBe(2027)
  })
  it('stays on another year at new year, while the month moves on its own', () => {
    const store = openAt(2026, 11, 31)
    store.viewYear.value = 2025
    moveTo(store, 2027, 0, 1)
    expect(store.viewYear.value).toBe(2025)
    expect(store.viewMonth.value).toBe('2027-01')
  })
  it('stays on another month at new year, while the year moves on its own', () => {
    const store = openAt(2026, 11, 31)
    store.viewMonth.value = '2026-11'
    moveTo(store, 2027, 0, 1)
    expect(store.viewMonth.value).toBe('2026-11')
    expect(store.viewYear.value).toBe(2027)
  })
})

describe('S1 the unsaved draft when the day changes', () => {
  const typed = { amount: 765_000, method: 'transfer', note: 'chị Tư' } as const
  const openWith = (draft: object) => {
    const store = openAt(2026, 2, 31)
    Object.assign(store.todayDraft, draft)
    return store
  }
  const empty = { day: 'today', amount: 0, note: '' }

  it.each([
    ['an amount and a note', typed],
    ['only an amount', { ...typed, note: '' }],
    ['only a note', { ...typed, amount: 0 }],
  ])('follows its day to "Hôm qua" after one day, with %s', (_name, draft) => {
    const store = openWith({ day: 'today', ...draft })
    moveTo(store, 2026, 3, 1)
    expect(store.todayDraft).toEqual({ day: 'yesterday', ...draft })
  })
  it.each([
    ['an amount and a note', typed],
    ['only a note', { ...typed, amount: 0 }],
  ])('is dropped after one day when it was for "Hôm qua", with %s', (_name, draft) => {
    const store = openWith({ day: 'yesterday', ...draft })
    moveTo(store, 2026, 3, 1)
    expect(store.todayDraft).toMatchObject(empty)
  })
  it.each(['today', 'yesterday'])('is dropped after two days or more when it was for %s', (day) => {
    for (const date of [
      [2026, 3, 2],
      [2026, 4, 1],
      [2027, 2, 31],
    ] as [number, number, number][]) {
      const store = openWith({ day, ...typed })
      moveTo(store, ...date)
      expect(store.todayDraft).toMatchObject(empty)
    }
  })
  it('is dropped on the second midnight when the app saw both', () => {
    const store = openWith({ day: 'today', ...typed })
    moveTo(store, 2026, 3, 1)
    moveTo(store, 2026, 3, 2)
    expect(store.todayDraft).toMatchObject(empty)
  })
  it.each(['today', 'yesterday'])('does not change on the same day or when the clock goes back, for %s', (day) => {
    for (const date of [
      [2026, 2, 31],
      [2026, 2, 30],
      [2026, 1, 1],
    ] as [number, number, number][]) {
      const store = openWith({ day, ...typed })
      moveTo(store, ...date)
      expect(store.todayDraft).toEqual({ day, ...typed })
    }
  })
  it.each(['today', 'yesterday'])('does not change when nothing is typed, for %s', (day) => {
    for (const date of [
      [2026, 3, 1],
      [2026, 3, 2],
    ] as [number, number, number][]) {
      const store = openWith({ day, amount: 0, method: 'transfer', note: '' })
      moveTo(store, ...date)
      expect(store.todayDraft).toEqual({ day, amount: 0, method: 'transfer', note: '' })
    }
  })
})

// Taking the whole-month total out of the book. Runs in node, with in-memory ports.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings } from '../../domain/settings/settings'
import { createStore } from '../store'

const day: Entry = { id: 'd', date: '2026-03-31', amount: 1_000, method: 'cash', note: '' }
const total = (month: string, method: Entry['method'], amount: number): Entry => ({
  id: `thang-${month}-${method}`,
  date: `${month}-28`,
  amount,
  method,
  note: '',
  scope: 'month',
})
const MARCH = [total('2026-03', 'cash', 5_000_000), total('2026-03', 'transfer', 2_000_000)]
const OTHERS = [day, total('2026-02', 'cash', 1), total('2025-03', 'cash', 2)]
const ids = (entries: Entry[]) => entries.map((e) => e.id).sort()

const open = () => {
  const disk = { entries: [...OTHERS, ...MARCH], broken: false }
  const store = createStore({
    entries: {
      load: () => [...disk.entries],
      save: (next) => {
        if (disk.broken) throw new Error('cannot write')
        disk.entries = [...next]
      },
    },
    settings: { load: () => normalizeSettings(null), save: () => {} },
    clock: { now: () => new Date(2026, 2, 10, 12), today: () => '2026-03-10' },
  })
  return { store, disk }
}

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
afterEach(() => vi.useRealTimers())

describe('removing the total of a month', () => {
  it('takes out both methods, and keeps the days and the totals of other months', () => {
    const { store, disk } = open()
    expect(store.removeMonthTotal('2026-03', 'xong')).toBe(true)
    expect(ids(store.entries.value)).toEqual(ids(OTHERS))
    expect(ids(disk.entries)).toEqual(ids(OTHERS))
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: 'xong' })
  })
  it('can be taken back', () => {
    const { store, disk } = open()
    store.removeMonthTotal('2026-03', 'xong')
    store.toast.value?.undo?.()
    expect(ids(store.entries.value)).toEqual(ids([...OTHERS, ...MARCH]))
    expect(store.entries.value.filter((e) => e.scope === 'month' && e.date.startsWith('2026-03'))).toEqual(MARCH)
    expect(ids(disk.entries)).toEqual(ids([...OTHERS, ...MARCH]))
  })
  it('keeps the total and says so when the device cannot save', () => {
    const { store, disk } = open()
    disk.broken = true
    expect(store.removeMonthTotal('2026-03', 'xong')).toBe(false)
    expect(ids(store.entries.value)).toEqual(ids([...OTHERS, ...MARCH]))
    expect(store.toast.value?.kind).toBe('error')
  })
})

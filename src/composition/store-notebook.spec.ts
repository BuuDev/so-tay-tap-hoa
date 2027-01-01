// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../domain/revenue'

const entry: Entry = { id: 'a', date: '2026-03-05', amount: 100_000, method: 'cash', note: '' }

const load = async () => {
  vi.resetModules()
  return await import('./store')
}

// Replaces the whole storage: happy-dom caches setItem after its first use, so a later spy on
// Storage.prototype is never called.
const breakStorage = () => {
  const real = localStorage
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => real.getItem(key),
    removeItem: (key: string) => real.removeItem(key),
    clear: () => real.clear(),
    setItem: () => {
      throw new Error('QuotaExceededError')
    },
  })
}

let store: Awaited<ReturnType<typeof load>>

beforeEach(async () => {
  localStorage.clear()
  store = await load()
})
afterEach(() => vi.unstubAllGlobals())

describe('AC-J commitQuietly', () => {
  it('saves and updates entries without a toast', async () => {
    expect(store.commitQuietly([entry])).toBe(true)
    expect(store.entries.value).toEqual([entry])
    expect(store.toast.value).toBeNull()
    expect((await load()).entries.value).toEqual([entry])
  })
  it('leaves an existing toast alone', () => {
    store.notify('ok', 'trước đó')
    store.commitQuietly([entry])
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: 'trước đó' })
  })
  it('can save an empty list', () => {
    store.commitQuietly([entry])
    expect(store.commitQuietly([])).toBe(true)
    expect(store.entries.value).toEqual([])
  })
  it('keeps entries and shows an error toast when saving fails', () => {
    store.commitQuietly([entry])
    breakStorage()
    expect(store.commitQuietly([])).toBe(false)
    expect(store.entries.value).toEqual([entry])
    expect(store.toast.value?.kind).toBe('error')
  })
})

describe('AC-J monthMode', () => {
  it("starts as 'calendar'", () => {
    expect(store.monthMode.value).toBe('calendar')
  })
})

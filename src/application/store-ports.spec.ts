// AC-Q: the store works through its ports only. Runs in node, with in-memory fakes.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../domain/revenue/entry'
import { normalizeSettings, type Settings } from '../domain/settings/settings'
import { createStore } from './store'

const entry = (over: Partial<Entry> = {}): Entry => ({
  id: 'a',
  date: '2026-01-15',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

// Snapshots are taken at the moment of saving, as a real repository would.
const fakes = (entries: Entry[] = [], settings: Partial<Settings> = {}) => {
  const saved = { entries: [] as Entry[][], settings: [] as Settings[] }
  const state = { broken: false }
  const write = () => {
    if (state.broken) throw new Error('cannot write')
  }
  const ports = {
    entries: {
      load: () => copy(entries),
      save: vi.fn((next: Entry[]) => {
        write()
        saved.entries.push(copy(next))
      }),
    },
    settings: {
      load: (): Settings => ({ ...normalizeSettings(null), ...copy(settings) }),
      save: vi.fn((next: Settings) => {
        write()
        saved.settings.push(copy(next))
      }),
    },
    clock: { now: () => new Date(2026, 2, 10, 12), today: () => '2026-03-10' },
  }
  return { ports, saved, state }
}

// Any use of localStorage is recorded.
let storageUses: string[]
beforeEach(() => {
  storageUses = []
  vi.stubGlobal('localStorage', new Proxy({}, { get: (_, name) => (storageUses.push(String(name)), () => null) }))
})
afterEach(() => {
  expect(storageUses).toEqual([])
  vi.unstubAllGlobals()
})

describe('AC-Q loading', () => {
  it('starts with what the ports load', () => {
    const { ports } = fakes([entry()], { shopName: 'Cô Ba', daysOff: ['2026-03-01'] })
    const store = createStore(ports)
    expect(store.entries.value).toEqual([entry()])
    expect(store.settings).toEqual(ports.settings.load())
  })
  it('starts empty with default settings', () => {
    const store = createStore(fakes().ports)
    expect(store.entries.value).toEqual([])
    expect(store.settings).toEqual(normalizeSettings(null))
  })
})

describe('AC-Q entries', () => {
  it('commitEntries saves once and updates entries', () => {
    const { ports, saved } = fakes()
    const store = createStore(ports)
    const next = [entry()]
    expect(store.commitEntries(next, 'ok')).toBe(true)
    expect(ports.entries.save).toHaveBeenCalledTimes(1)
    expect(saved.entries).toEqual([next])
    expect(store.entries.value).toEqual(next)
  })
  it.each(['commitEntries', 'commitQuietly'] as const)('%s keeps entries when the port throws', (name) => {
    const { ports, state } = fakes([entry()])
    const store = createStore(ports)
    state.broken = true
    const result = name === 'commitEntries' ? store.commitEntries([], 'ok') : store.commitQuietly([])
    expect(result).toBe(false)
    expect(store.entries.value).toEqual([entry()])
    expect(store.toast.value?.kind).toBe('error')
  })
})

describe('AC-Q settings', () => {
  it('updateSettings saves the new value', () => {
    const { ports, saved } = fakes()
    createStore(ports).updateSettings({ shopName: 'A' })
    expect(ports.settings.save).toHaveBeenCalled()
    expect(saved.settings.at(-1)?.shopName).toBe('A')
  })
  it('updateSettings rolls back when the port throws', () => {
    const { ports, state } = fakes([], { shopName: 'cũ' })
    const store = createStore(ports)
    state.broken = true
    expect(store.updateSettings({ shopName: 'mới' })).toBe(false)
    expect(store.settings.shopName).toBe('cũ')
  })
  it('markDayOff saves the day', () => {
    const { ports, saved } = fakes()
    createStore(ports).markDayOff('2026-03-02', true)
    expect(saved.settings.at(-1)?.daysOff).toContain('2026-03-02')
  })
})

describe('AC-Q isolation', () => {
  it('two stores do not share state', () => {
    const first = fakes()
    const second = fakes()
    const a = createStore(first.ports)
    const b = createStore(second.ports)
    a.commitEntries([entry()], 'ok')
    a.updateSettings({ shopName: 'A' })
    a.markDayOff('2026-03-02', true)
    expect(b.entries.value).toEqual([])
    expect(b.settings).toEqual(normalizeSettings(null))
    expect(b.toast.value).toBeNull()
    expect(second.ports.entries.save).not.toHaveBeenCalled()
    expect(second.ports.settings.save).not.toHaveBeenCalled()
  })
})

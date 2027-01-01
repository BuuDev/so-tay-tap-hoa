// Restoring a backup file and taking the whole of it back. Runs in node, with in-memory ports.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { diffBook, type BookChange } from '../../domain/revenue'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings, type Settings } from '../../domain/settings/settings'
import { toastText, UNDO_LABEL } from '../../presentation/shop/shared/messages.texts'
import { createStore } from '../store'

const entry = (id: string, amount = 100_000, over: Partial<Entry> = {}): Entry => ({
  id,
  date: '2026-03-05',
  amount,
  method: 'cash',
  note: '',
  ...over,
})
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T
const byId = (list: Entry[]) => copy(list).sort((a, b) => a.id.localeCompare(b.id))

const open = (entries: Entry[] = [], settings: Partial<Settings> = {}) => {
  const kept = { entries: copy(entries), settings: { ...normalizeSettings(null), ...copy(settings) } }
  const broken = { entries: false, settings: false }
  const made = createStore({
    entries: {
      load: () => copy(kept.entries),
      save: (next) => {
        if (broken.entries) throw new Error('cannot write')
        kept.entries = copy(next)
      },
    },
    settings: {
      load: () => copy(kept.settings),
      save: (next) => {
        if (broken.settings) throw new Error('cannot write')
        kept.settings = copy(next)
      },
    },
    clock: { now: () => new Date(2026, 2, 10, 12), today: () => '2026-03-10' },
  })
  // The message as the person reads it.
  const toast = computed(() => made.toast.value && { ...made.toast.value, text: toastText(made.toast.value.text) })
  const store = { ...made, toast }
  /** What the screens show and what is stored must be the same book. */
  const state = () => {
    expect(byId(store.entries.value)).toEqual(byId(kept.entries))
    expect(copy(store.settings)).toEqual(kept.settings)
    return { entries: byId(kept.entries), settings: copy(kept.settings) }
  }
  /** The message as the app keeps it, not yet in words. */
  const said = () => made.toast.value?.text
  return { store, broken, state, said }
}

// The words are decided in the texts file; only which message it is matters here.
const TAKE_BACK = `"${UNDO_LABEL.restore}"`
const UNDONE = toastText({ code: 'undone' })

const DETAILS = { shopName: 'Cô Ba', ownerName: 'Trần Thị Ba', taxCode: '0123456789', address: '12 Lê Lợi' }
const FILE = open([entry('a', 999_000), entry('b', 200_000)], {
  ...DETAILS,
  daysOff: ['2026-03-07'],
  notebookTotals: { '2026-03': 5_000_000 },
}).store.backupJson()

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
afterEach(() => vi.useRealTimers())

describe('restoring a backup', () => {
  it('brings in the entries, closed days, notebook totals and shop details', () => {
    const { store, state } = open()
    expect(store.restoreBackup(FILE)).toBe(2)
    expect(state().entries).toEqual([entry('a', 999_000), entry('b', 200_000)])
    expect(state().settings).toMatchObject({
      ...DETAILS,
      daysOff: ['2026-03-07'],
      notebookTotals: { '2026-03': 5_000_000 },
    })
  })
  it.each<[string, Entry[], number]>([
    ['an empty book', [], 2],
    ['a book with other entries', [entry('x'), entry('y'), entry('z')], 5],
    ['a book that has one of them already', [entry('a'), entry('z')], 3],
    ['a book that has them all', [entry('a', 999_000), entry('b', 200_000)], 2],
  ])('says how many entries the file had and how many the book has now: %s', (_name, mine, total) => {
    const { store, said } = open(mine)
    store.restoreBackup(FILE)
    expect(store.entries.value).toHaveLength(total)
    expect(said()).toEqual({ code: 'restored', count: 2, total })
  })
  it('keeps the shop details this device already has', () => {
    const { store } = open([], { shopName: 'Tạp hoá Tư' })
    store.restoreBackup(FILE)
    expect(store.settings.shopName).toBe('Tạp hoá Tư')
  })
})

describe(`${TAKE_BACK} after a restore`, () => {
  it.each<[string, Entry[], Partial<Settings>]>([
    ['an empty book without details', [], {}],
    ['a book with entries the file changes', [entry('a', 100_000), entry('z', 5)], {}],
    [
      'a book with its own closed days, totals and details',
      [entry('a', 100_000), entry('z', 5)],
      {
        shopName: 'Tạp hoá Tư',
        daysOff: ['2026-03-01'],
        notebookTotals: { '2026-02': 1_000, '2026-03': 7_000 },
        lastBackup: '2026-03-01',
      },
    ],
    ['a book that already has the closed day of the file', [entry('b', 200_000)], { daysOff: ['2026-03-07'] }],
  ])('puts back exactly %s', (_name, entries, settings) => {
    const { store, state } = open(entries, settings)
    const before = state()
    store.restoreBackup(FILE)
    expect(state()).not.toEqual(before)
    const toast = store.toast.value
    const total = new Set([...entries.map((e) => e.id), 'a', 'b']).size
    const text = toastText({ code: 'restored', count: 2, total })
    expect(toast).toMatchObject({ kind: 'ok', text, undoKind: 'restore' })
    toast?.undo?.()
    expect(state()).toEqual(before)
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: UNDONE })
  })
  it('leaves alone an entry written after the restore', () => {
    const { store, state } = open([entry('a', 100_000)])
    store.restoreBackup(FILE)
    const undo = store.toast.value?.undo
    store.commitEntries([...store.entries.value, entry('later', 7)], 'ok')
    undo?.()
    expect(state().entries).toEqual([entry('a', 100_000), entry('later', 7)])
  })
})

describe(`${TAKE_BACK} when life went on since the restore`, () => {
  it('keeps a day marked as closed since, and takes back those of the file', () => {
    const { store, state } = open([], { daysOff: ['2026-03-01'] })
    store.restoreBackup(FILE)
    const undo = store.toast.value?.undo
    store.markDayOff('2026-03-08', true)
    undo?.()
    expect(state().settings.daysOff).toEqual(['2026-03-01', '2026-03-08'])
  })
  it('keeps a notebook total written since for another month', () => {
    const { store, state } = open()
    store.restoreBackup(FILE)
    const undo = store.toast.value?.undo
    store.saveNotebookTotal('2026-04', 9)
    undo?.()
    expect(state().settings.notebookTotals).toEqual({ '2026-04': 9 })
  })
  it('keeps an entry that came from the account since', () => {
    const { store, state } = open([entry('a', 100_000)])
    store.restoreBackup(FILE)
    const undo = store.toast.value?.undo
    store.receiveEntries([...store.entries.value, entry('theirs', 8)])
    undo?.()
    expect(state().entries).toEqual([entry('a', 100_000), entry('theirs', 8)])
  })
})

describe(`${TAKE_BACK} after the person touched an entry of the file`, () => {
  // `a` was here with another amount, `b` came only from the file.
  const MINE = [entry('a', 100_000), entry('z', 5)]
  const restored = (mine: Entry[] = MINE) => {
    const made = open(mine)
    made.store.restoreBackup(FILE)
    return { ...made, undo: made.store.toast.value?.undo }
  }
  const change = (store: ReturnType<typeof open>['store'], next: Entry) => store.recordEntry(next, 'Đã lưu')

  it('keeps the change to an entry that was here before, and takes the rest of the file out', () => {
    const { store, state, undo } = restored()
    change(store, entry('a', 123_000))
    undo?.()
    expect(state().entries).toEqual([entry('a', 123_000), entry('z', 5)])
  })
  it('keeps the change to an entry only the file had, and puts the other one back', () => {
    const { store, state, undo } = restored()
    change(store, entry('b', 456_000))
    undo?.()
    expect(state().entries).toEqual([entry('a', 100_000), entry('b', 456_000), entry('z', 5)])
  })
  it.each<[string, Partial<Entry>]>([
    ['way of being paid', { method: 'transfer' }],
    ['note', { note: 'chị Tư' }],
  ])('keeps a change of only the %s', (_name, over) => {
    const { store, state, undo } = restored()
    change(store, entry('a', 999_000, over))
    change(store, entry('b', 200_000, over))
    undo?.()
    expect(state().entries).toEqual([entry('a', 999_000, over), entry('b', 200_000, over), entry('z', 5)])
  })
  it('keeps the change to an entry that was the same here and in the file', () => {
    const { store, state, undo } = restored([entry('b', 200_000)])
    change(store, entry('b', 456_000))
    undo?.()
    expect(state().entries).toEqual([entry('b', 456_000)])
  })
  it('does not bring back an entry removed since, whether it was here before or not', () => {
    const { store, state, undo } = restored()
    store.removeEntry('a', 'Đã xoá.')
    store.removeEntry('b', 'Đã xoá.')
    undo?.()
    expect(state().entries).toEqual([entry('z', 5)])
  })
  it('tells the account only of the entries it put back', () => {
    const { store, undo } = restored()
    change(store, entry('a', 123_000))
    const told: BookChange[] = []
    store.onBookChanged((before, after) => told.push(...diffBook(before, after)))
    undo?.()
    expect(told).toEqual([{ id: 'b', entry: null }])
  })
  it('still keeps the change when the first press could not be saved', () => {
    const { store, broken, state, undo } = restored()
    change(store, entry('a', 123_000))
    broken.entries = true
    undo?.()
    broken.entries = false
    store.toast.value?.undo?.()
    expect(state().entries).toEqual([entry('a', 123_000), entry('z', 5)])
  })
})

describe(`${TAKE_BACK} after the person changed the settings the file filled in`, () => {
  const restored = (settings: Partial<Settings> = {}) => {
    const made = open([], settings)
    const before = made.state().settings
    made.store.restoreBackup(FILE)
    return { ...made, before, undo: made.store.toast.value?.undo }
  }
  const KEYS = ['shopName', 'ownerName', 'taxCode', 'address'] as const

  it.each(KEYS)('keeps the %s typed since, and empties the other details again', (key) => {
    const { store, state, before, undo } = restored()
    store.updateSettings({ [key]: '079123456789' })
    undo?.()
    expect(state().settings).toEqual({ ...before, [key]: '079123456789' })
  })
  it.each(KEYS)('does not bring back the %s emptied since', (key) => {
    const { store, state, before, undo } = restored()
    store.updateSettings({ [key]: '' })
    undo?.()
    expect(state().settings).toEqual(before)
  })
  it('keeps every detail when all were changed since', () => {
    const { store, state, before, undo } = restored()
    const mine = { shopName: 'Tạp hoá Tư', ownerName: 'Lê Văn Tư', taxCode: '079123456789', address: '5 Hai Bà Trưng' }
    store.updateSettings(mine)
    undo?.()
    expect(state().settings).toEqual({ ...before, ...mine })
  })
  it('keeps the notebook total changed since for the month of the file, and takes back the rest', () => {
    const { store, state, before, undo } = restored({ notebookTotals: { '2026-02': 1_000 } })
    store.saveNotebookTotal('2026-03', 6_000_000)
    undo?.()
    expect(state().settings).toEqual({ ...before, notebookTotals: { '2026-02': 1_000, '2026-03': 6_000_000 } })
  })
  it('does not bring back a notebook total taken away since', () => {
    const { store, state, before, undo } = restored({ notebookTotals: { '2026-02': 1_000 } })
    store.saveNotebookTotal('2026-03', 0)
    store.saveNotebookTotal('2026-02', 0)
    undo?.()
    expect(state().settings).toEqual({ ...before, notebookTotals: {} })
  })
  it('does not bring back a closed day opened since, whether it was here before or not', () => {
    const { store, state, before, undo } = restored({ daysOff: ['2026-03-01', '2026-03-02'] })
    store.markDayOff('2026-03-07', false)
    store.markDayOff('2026-03-01', false)
    undo?.()
    expect(state().settings).toEqual({ ...before, daysOff: ['2026-03-02'] })
  })
  it('still keeps the changes when the first press could not be saved', () => {
    const { store, broken, state, before, undo } = restored()
    store.updateSettings({ shopName: 'Tạp hoá Tư' })
    store.saveNotebookTotal('2026-03', 6_000_000)
    broken.entries = true
    undo?.()
    expect(state().settings).toMatchObject({ shopName: 'Tạp hoá Tư', ownerName: DETAILS.ownerName })
    broken.entries = false
    store.toast.value?.undo?.()
    expect(state().settings).toEqual({
      ...before,
      shopName: 'Tạp hoá Tư',
      notebookTotals: { '2026-03': 6_000_000 },
    })
  })
})

describe(`${TAKE_BACK} the device cannot save`, () => {
  it.each(['settings', 'entries'] as const)('takes nothing back when the %s fail, and can be pressed again', (part) => {
    const { store, broken, state } = open([entry('a', 100_000)], { daysOff: ['2026-03-01'] })
    const before = state()
    store.restoreBackup(FILE)
    const undo = store.toast.value?.undo
    store.commitEntries([...store.entries.value, entry('later', 7)], 'ok')
    store.markDayOff('2026-03-08', true)
    const restored = state()
    broken[part] = true
    undo?.()
    for (let again = 0; again < 2; again++) {
      expect(state()).toEqual(restored)
      expect(store.toast.value).toMatchObject({ kind: 'error', undoKind: 'restore' })
      expect(store.toast.value?.undo).toBeTypeOf('function')
      store.toast.value?.undo?.()
    }
    broken[part] = false
    store.toast.value?.undo?.()
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: UNDONE })
    expect(state().entries).toEqual([...before.entries, entry('later', 7)])
    expect(state().settings).toEqual({ ...before.settings, daysOff: ['2026-03-01', '2026-03-08'] })
  })
})

describe('a restore the device cannot save', () => {
  const MINE = [entry('a', 100_000), entry('z', 5)]
  const SETTINGS = { shopName: '', daysOff: ['2026-03-01'] }

  it.each(['settings', 'entries'] as const)('changes nothing when writing the %s fails', (part) => {
    const { store, broken, state } = open(MINE, SETTINGS)
    const before = state()
    broken[part] = true
    expect(() => store.restoreBackup(FILE)).toThrow()
    expect(state()).toEqual(before)
    expect(store.toast.value?.kind).not.toBe('ok')
  })
  it('works again once the device can save', () => {
    const { store, broken, state } = open(MINE, SETTINGS)
    broken.settings = true
    expect(() => store.restoreBackup(FILE)).toThrow()
    broken.settings = false
    store.restoreBackup(FILE)
    expect(state().entries).toEqual([entry('a', 999_000), entry('b', 200_000), entry('z', 5)])
    expect(state().settings.daysOff).toEqual(['2026-03-01', '2026-03-07'])
  })
  it('changes nothing for a file that is no backup', () => {
    const { store, state } = open(MINE, SETTINGS)
    const before = state()
    expect(() => store.restoreBackup('xin chào')).toThrow()
    expect(state()).toEqual(before)
  })
})

// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../domain/revenue'

const entry = (over: Partial<Entry> = {}): Entry => ({
  id: 'a',
  date: '2026-01-15',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})

const freshStore = async () => {
  localStorage.clear()
  vi.resetModules()
  return await import('./store')
}

// A new module instance reading what is already on the device.
const reloadStore = async () => {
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

const shop = { shopName: 'Tạp hoá Cô Ba', ownerName: 'Ba', taxCode: '8123456789', address: 'Chợ Lớn' }

let store: Awaited<ReturnType<typeof freshStore>>

beforeEach(async () => {
  store = await freshStore()
})
afterEach(() => vi.unstubAllGlobals())

describe('AC-F commitEntries', () => {
  it('saves, updates entries and shows an ok toast', async () => {
    expect(store.commitEntries([entry()], 'Đã ghi')).toBe(true)
    expect(store.entries.value).toEqual([entry()])
    expect(store.toast.value).toEqual({ kind: 'ok', text: 'Đã ghi' })
    expect((await reloadStore()).entries.value).toEqual([entry()])
  })
  it('can be undone when undoable', () => {
    store.commitEntries([entry({ id: '1' })], 'một')
    store.commitEntries([entry({ id: '1' }), entry({ id: '2' })], 'hai', true)
    const undo = store.toast.value?.undo
    expect(undo).toBeTypeOf('function')
    undo?.()
    expect(store.entries.value).toEqual([entry({ id: '1' })])
  })
  it('keeps entries and shows an error toast when saving fails', () => {
    store.commitEntries([entry({ id: '1' })], 'một')
    breakStorage()
    expect(store.commitEntries([], 'xoá')).toBe(false)
    expect(store.entries.value).toEqual([entry({ id: '1' })])
    expect(store.toast.value?.kind).toBe('error')
  })
})

describe('AC-F updateSettings', () => {
  it('changes and saves the settings', async () => {
    expect(store.updateSettings({ shopName: 'Cô Ba' })).toBe(true)
    expect(store.settings.shopName).toBe('Cô Ba')
    expect((await reloadStore()).settings.shopName).toBe('Cô Ba')
  })
  it('keeps the old value when saving fails', () => {
    store.updateSettings({ shopName: 'cũ' })
    breakStorage()
    expect(store.updateSettings({ shopName: 'mới' }, 'Đã lưu')).toBe(false)
    expect(store.settings.shopName).toBe('cũ')
  })
})

describe('AC-F backupJson / restoreBackup', () => {
  const list = [entry({ id: '1' }), entry({ id: '2', date: '2026-03-31', method: 'transfer', scope: 'month' })]

  it('puts every entry and the shop details in the backup', () => {
    store.commitEntries(list, 'ok')
    store.updateSettings(shop)
    const data = JSON.parse(store.backupJson())
    expect(data.entries).toEqual(list)
    expect(data.shop).toEqual(shop)
  })
  it('backs up an empty book', () => {
    expect(JSON.parse(store.backupJson()).entries).toEqual([])
  })
  it('round-trips into a clean store, filling the empty shop details', async () => {
    store.commitEntries(list, 'ok')
    store.updateSettings(shop)
    const json = store.backupJson()
    const clean = await freshStore()
    expect(clean.restoreBackup(json)).toBe(2)
    expect(clean.entries.value).toEqual(list)
    expect(clean.settings).toMatchObject(shop)
    expect((await reloadStore()).entries.value).toEqual(list)
  })
  it('merges by id, keeps other entries and returns the count in the file', () => {
    store.commitEntries([entry({ id: '1', amount: 1 }), entry({ id: '2', amount: 2 })], 'ok')
    const count = store.restoreBackup(
      JSON.stringify({ entries: [entry({ id: '2', amount: 20 }), entry({ id: '3', amount: 3 })] }),
    )
    expect(count).toBe(2)
    expect(store.entries.value.map((e) => [e.id, e.amount]).sort()).toEqual([
      ['1', 1],
      ['2', 20],
      ['3', 3],
    ])
  })
  it('does not overwrite shop details this device already has', () => {
    store.updateSettings({ shopName: 'Tên của máy này' })
    store.restoreBackup(JSON.stringify({ entries: [], shop }))
    expect(store.settings).toMatchObject({ ...shop, shopName: 'Tên của máy này' })
  })
  it('returns 0 for an empty backup', () => {
    store.commitEntries(list, 'ok')
    expect(store.restoreBackup('[]')).toBe(0)
    expect(store.entries.value).toEqual(list)
  })
  it.each([
    ['a bare list', [entry({ id: '9' })]],
    ['{ entries } without shop', { entries: [entry({ id: '9' })] }],
  ])('reads the old format: %s', (_name, data) => {
    expect(store.restoreBackup(JSON.stringify(data))).toBe(1)
    expect(store.entries.value).toEqual([entry({ id: '9' })])
  })
  it.each(['', 'không phải json', '{hỏng'])('throws SyntaxError for %j and keeps the book', (text) => {
    store.commitEntries(list, 'ok')
    expect(() => store.restoreBackup(text)).toThrow(SyntaxError)
    expect(store.entries.value).toEqual(list)
  })
  it.each(['{"foo":1}', 'null', '5', '"abc"', '{"entries":"abc"}'])(
    'throws for JSON %s that is not a backup and keeps the book',
    (text) => {
      store.commitEntries(list, 'ok')
      expect(() => store.restoreBackup(text)).toThrow(Error)
      expect(store.entries.value).toEqual(list)
    },
  )
})

describe('AC-F ask', () => {
  it.each([true, false])('resolves %s and clears the question', async (yes) => {
    const answer = store.ask({ title: 'Xoá?', text: 'Xoá khoản này?', yes: 'Xoá' })
    expect(store.question.value).toMatchObject({ title: 'Xoá?', text: 'Xoá khoản này?', yes: 'Xoá' })
    store.question.value?.answer(yes)
    await expect(answer).resolves.toBe(yes)
    expect(store.question.value).toBeNull()
  })
})

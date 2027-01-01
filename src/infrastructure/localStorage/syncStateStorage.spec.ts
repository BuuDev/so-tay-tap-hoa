// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_SYNC_STATE, type SyncState } from '../../application/ports'
import { loadSyncState, saveSyncState } from './syncStateStorage'

const KEY = 'so-doanh-thu:sync:v1'
const full: SyncState = {
  accountId: 'acc-1',
  phone: '0123456789',
  pending: {
    a: { id: 'a', entry: { id: 'a', date: '2026-01-15', amount: 1, method: 'cash', note: '' } },
    b: { id: 'b', entry: null },
  },
  cursor: '2026-02-01T00:00:00.000Z',
  shopDirty: true,
  shopUpdatedAt: '2026-02-02T00:00:00.000Z',
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('sync state on the device', () => {
  it('AC-3 starts empty', () => {
    expect(loadSyncState()).toEqual(EMPTY_SYNC_STATE)
  })
  it('AC-3 reads back what was saved, removals still waiting included', () => {
    saveSyncState(full)
    expect(loadSyncState()).toEqual(full)
  })
  it.each(['', '{hỏng', 'null', '5', '"abc"', '[]', '{}'])('AC-3 reads %j as the empty state', (raw) => {
    localStorage.setItem(KEY, raw)
    expect(loadSyncState()).toEqual(EMPTY_SYNC_STATE)
  })
  it.each(['{"accountId":5,"pending":"x"}', '{"pending":{"a":null}}', '{"pending":{"a":{"id":"a","entry":{}}}}'])(
    'AC-3 does not throw on damaged fields %s',
    (raw) => {
      localStorage.setItem(KEY, raw)
      expect(() => loadSyncState()).not.toThrow()
      expect(loadSyncState().pending).toEqual({})
    },
  )
  it('R3 reads a state saved before phone numbers with an empty phone and the rest kept', () => {
    const { phone: _phone, ...old } = full
    localStorage.setItem(KEY, JSON.stringify({ ...old, taxCode: '0123456789' }))
    const state = loadSyncState()
    expect(state.phone).toBe('')
    expect(state).toMatchObject(old)
  })
  it('R3 keeps the phone number of the account', () => {
    saveSyncState({ ...EMPTY_SYNC_STATE, accountId: 'acc-1', phone: '0912345678' })
    expect(loadSyncState().phone).toBe('0912345678')
  })
  it.each(['abc', '12345', '091234567', '09123456789', '1912345678', ' ', '0912 abc 678'])(
    'reads a remembered "%s", which is no phone number, as an account without one, and keeps the rest',
    (phone) => {
      saveSyncState({ ...full, phone })
      expect(loadSyncState()).toEqual({ ...full, phone: '' })
    },
  )
  it.each([5, null, ['0912345678'], {}])('reads a phone that is not even text as none: %j', (phone) => {
    localStorage.setItem(KEY, JSON.stringify({ ...full, phone }))
    expect(loadSyncState()).toEqual({ ...full, phone: '' })
  })
  it('AC-3 throws when the state cannot be written', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    expect(() => saveSyncState(full)).toThrow()
  })
})

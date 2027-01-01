import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { AccountLockedError, type RemoteBook } from '../../application/ports'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings, sharedSettings } from '../../domain/settings/settings'
import { supabaseBook, toRemoteEntry, toRow } from './book'

const at = '2026-02-01T00:00:00.000Z'
const row = (over: Partial<Parameters<typeof toRemoteEntry>[0]> = {}) => ({
  id: 'a',
  date: '2026-01-15',
  amount: 100_000,
  method: 'cash',
  note: '',
  scope: null,
  deleted_at: null,
  updated_at: at,
  ...over,
})
const entry: Entry = { id: 'a', date: '2026-01-15', amount: 100_000, method: 'cash', note: '' }

describe('a row of the table', () => {
  it('AC-2 becomes a line of the book', () => {
    expect(toRemoteEntry(row())).toEqual({ entry, deleted: false, updatedAt: at })
  })
  it('AC-2 keeps a whole-month total marked', () => {
    expect(toRemoteEntry(row({ scope: 'month' }))?.entry.scope).toBe('month')
  })
  it('AC-4 marks a removed row as removed', () => {
    expect(toRemoteEntry(row({ deleted_at: at }))?.deleted).toBe(true)
  })
  it.each([1, Number.MAX_SAFE_INTEGER])('AC-2 accepts the amount %d', (amount) => {
    expect(toRemoteEntry(row({ amount }))?.entry.amount).toBe(amount)
  })
  it.each([
    { id: '' },
    { date: '15/01/2026' },
    { amount: 0 },
    { amount: -1 },
    { amount: 1.5 },
    { method: 'card' },
    { scope: 'year' },
  ])('AC-2 rejects the invalid row %j', (over) => {
    expect(toRemoteEntry(row(over))).toBeNull()
  })
})

describe('a line sent to the table', () => {
  it.each<Entry>([entry, { ...entry, method: 'transfer', note: 'gạo', scope: 'month' }])(
    'AC-2 comes back unchanged: %j',
    (line) => {
      const back = toRemoteEntry({ ...toRow(line), deleted_at: null, updated_at: at })
      expect(back?.entry).toEqual(line)
    },
  )
  it('AC-2 stores an ordinary day line with an empty scope', () => {
    expect(toRow(entry).scope).toBeNull()
  })
})

describe('a book the server refuses', () => {
  // Every query, however it is built, is answered with the same error.
  const refusing = (error: object): RemoteBook => {
    const query: object = new Proxy(
      {},
      {
        get: (_target, name) =>
          name === 'then'
            ? (done: (answer: unknown) => void) => done({ data: null, error })
            : () => query,
      },
    )
    return supabaseBook({ from: () => query, rpc: () => query } as unknown as SupabaseClient)
  }
  const CALLS: [string, (book: RemoteBook) => Promise<unknown>][] = [
    ['pullEntries', (book) => book.pullEntries(null)],
    ['pullEntries since a time', (book) => book.pullEntries(at)],
    ['pushEntries with a line', (book) => book.pushEntries([{ id: 'a', entry }])],
    ['pushEntries with a removal', (book) => book.pushEntries([{ id: 'a', entry: null }])],
    ['pullShop', (book) => book.pullShop()],
    ['pushShop', (book) => book.pushShop(sharedSettings(normalizeSettings(null)))],
  ]
  const thrownBy = (act: (book: RemoteBook) => Promise<unknown>, error: object) =>
    act(refusing(error)).then(
      () => 'nothing thrown',
      (thrown: unknown) => thrown,
    )

  it.each(CALLS)('N9 %s throws AccountLockedError when the account is locked', async (_name, act) => {
    expect(await thrownBy(act, { code: '42501', message: 'account locked' })).toBeInstanceOf(AccountLockedError)
  })
  it.each(
    CALLS.flatMap(([name, act]) =>
      [
        { code: '42501', message: 'new row violates row-level security policy' },
        { code: '42501', message: '' },
        { code: 'P0001', message: 'account locked' },
        { code: '', message: 'TypeError: Failed to fetch' },
      ].map((error) => [name, error, act] as const),
    ),
  )('N9 %s throws the original error for %j', async (_name, error, act) => {
    const thrown = await thrownBy(act, error)
    expect(thrown).not.toBeInstanceOf(AccountLockedError)
    expect(thrown).toBe(error)
  })
})

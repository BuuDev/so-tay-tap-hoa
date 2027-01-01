// Which question is asked before an account takes over this device. The whole way from signing in, with fake ports.
import { describe, expect, it } from 'vitest'
import { normalizeSettings } from '../../domain/settings/settings'
import { EMPTY_SYNC_STATE, type Account } from '../ports'
import { createStore } from '../store'
import { accountQuestion, type AccountQuestion } from './accountQuestion'
import { createSync } from './sync'

const NEW: Account = { id: 'new', phone: '0912345678' }
const entry = { id: 'a', date: '2026-01-15', amount: 1, method: 'cash' as const, note: '' }

/** What is asked when `who` signs in on a device holding two entries of `previous`. */
const askedFor = async (who: Account, previous: Account | null) => {
  const entries = [entry, { ...entry, id: 'b' }]
  const store = createStore({
    entries: { load: () => entries, save: () => {} },
    settings: { load: () => normalizeSettings(null), save: () => {} },
    clock: { now: () => new Date(2026, 2, 10, 12), today: () => '2026-03-10' },
  })
  const asked: AccountQuestion[] = []
  const sync = createSync({
    book: store,
    auth: { current: async () => null, signUp: async () => who, signIn: async () => who, signOut: async () => {} },
    remote: {
      pullEntries: async () => [],
      pushEntries: async () => {},
      pullShop: async () => null,
      pushShop: async () => '',
    },
    state: {
      load: () => ({ ...EMPTY_SYNC_STATE, accountId: previous?.id ?? null, phone: previous?.phone ?? '' }),
      save: () => {},
    },
    confirm: async (question, account, held) => {
      asked.push(accountQuestion(question, account, held, entries.length))
      return false
    },
  })
  expect(await sync.signIn('0912345678', 'mat-khau-1')).toBe(asked.length > 0 ? 'declined' : 'ok')
  expect(store.entries.value).toEqual(entries)
  return asked
}

describe('the question before joining an account', () => {
  it.each<[string, Account, Account | null, AccountQuestion['code']]>([
    ['a book of no account', NEW, null, 'join'],
    ['the book of another id under the same number', NEW, { id: 'old', phone: '0912345678' }, 'rejoin'],
    ['the book of another number', NEW, { id: 'old', phone: '0987654321' }, 'switch'],
    ['a book without a number, for one with', NEW, { id: 'old', phone: '' }, 'switch'],
    ['the book of a number, for one without', { id: 'new', phone: '' }, { id: 'old', phone: '0912345678' }, 'switch'],
    ['two accounts that both have no number', { id: 'new', phone: '' }, { id: 'old', phone: '' }, 'switch'],
    ['two accounts with the same broken number', { id: 'new', phone: '12' }, { id: 'old', phone: '12' }, 'switch'],
  ])('for %s', async (_name, who, previous, code) => {
    expect(await askedFor(who, previous)).toEqual([
      { code, phone: who.phone, previousPhone: previous?.phone ?? '', count: 2 },
    ])
  })
  it('is not asked when the device holds the book of that very account', async () => {
    expect(await askedFor(NEW, { ...NEW })).toEqual([])
  })
})

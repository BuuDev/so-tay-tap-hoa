import { describe, expect, it } from 'vitest'
import type { Entry } from './entry'
import { applyRemote, diffBook, joinBooks, latestUpdate, type RemoteEntry } from './sync'

const entry = (over: Partial<Entry> = {}): Entry => ({
  id: 'a',
  date: '2026-01-15',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})
const remote = (over: Partial<Entry> = {}, deleted = false, updatedAt = '2026-02-01T00:00:00.000Z'): RemoteEntry => ({
  entry: entry(over),
  deleted,
  updatedAt,
})
const byId = <T extends { id: string }>(list: T[]) => [...list].sort((a, b) => a.id.localeCompare(b.id))
const none: ReadonlySet<string> = new Set()

describe('diffBook', () => {
  it('AC-3 finds nothing between two empty books', () => {
    expect(diffBook([], [])).toEqual([])
  })
  it('AC-3 finds nothing when the lines are the same', () => {
    expect(diffBook([entry()], [entry()])).toEqual([])
  })
  it('AC-2 reports an added line with its content', () => {
    expect(diffBook([], [entry()])).toEqual([{ id: 'a', entry: entry() }])
  })
  it.each<Partial<Entry>>([
    { amount: 1 },
    { date: '2026-01-16' },
    { method: 'transfer' },
    { note: 'gạo' },
    { scope: 'month' },
  ])('AC-2 reports a line edited to %j', (over) => {
    expect(diffBook([entry()], [entry(over)])).toEqual([{ id: 'a', entry: entry(over) }])
  })
  it('AC-4 reports a removed line with no content', () => {
    expect(diffBook([entry()], [])).toEqual([{ id: 'a', entry: null }])
  })
  it('AC-2 reports only the lines that changed', () => {
    const before = [entry({ id: '1' }), entry({ id: '2' }), entry({ id: '3' })]
    const after = [entry({ id: '1' }), entry({ id: '2', amount: 2 }), entry({ id: '4' })]
    expect(byId(diffBook(before, after))).toEqual([
      { id: '2', entry: entry({ id: '2', amount: 2 }) },
      { id: '3', entry: null },
      { id: '4', entry: entry({ id: '4' }) },
    ])
  })
})

describe('applyRemote', () => {
  it('AC-2 keeps the book when nothing arrives', () => {
    expect(applyRemote([entry()], [], none)).toEqual([entry()])
  })
  it('AC-2 adds a line from the account', () => {
    expect(applyRemote([], [remote()], none)).toEqual([entry()])
  })
  it('AC-2 takes the account version of a line with no unsent change', () => {
    expect(applyRemote([entry()], [remote({ amount: 5 })], none)).toEqual([entry({ amount: 5 })])
  })
  it('AC-4 removes a line the account has removed', () => {
    expect(applyRemote([entry(), entry({ id: 'b' })], [remote({}, true)], none)).toEqual([entry({ id: 'b' })])
  })
  it('AC-4 does not add a removed line this device never had', () => {
    expect(applyRemote([], [remote({}, true)], none)).toEqual([])
  })
  it('AC-3 does not overwrite a line with an unsent edit', () => {
    expect(applyRemote([entry({ amount: 7 })], [remote({ amount: 5 })], new Set(['a']))).toEqual([
      entry({ amount: 7 }),
    ])
  })
  it('AC-3 does not drop a line with an unsent edit when the account removed it', () => {
    expect(applyRemote([entry({ amount: 7 })], [remote({}, true)], new Set(['a']))).toEqual([entry({ amount: 7 })])
  })
  it('AC-4 does not bring back a line whose removal is not sent yet', () => {
    expect(applyRemote([], [remote()], new Set(['a']))).toEqual([])
  })
})

describe('joinBooks', () => {
  it('AC-6 joins 3 lines here and 2 on the account, one shared, into 4', () => {
    const local = [entry({ id: '1' }), entry({ id: '2' }), entry({ id: '3', amount: 3 })]
    const joined = joinBooks(local, [remote({ id: '3', amount: 30 }), remote({ id: '4' })])
    expect(byId(joined.entries)).toEqual([
      entry({ id: '1' }),
      entry({ id: '2' }),
      entry({ id: '3', amount: 30 }),
      entry({ id: '4' }),
    ])
    expect(byId(joined.toSend)).toEqual([entry({ id: '1' }), entry({ id: '2' })])
  })
  it('AC-6 drops a shared line the account has removed and does not send it', () => {
    const joined = joinBooks([entry({ id: '1' })], [remote({ id: '1' }, true)])
    expect(joined).toEqual({ entries: [], toSend: [] })
  })
  it('AC-6 sends everything when the account is empty', () => {
    expect(joinBooks([entry()], [])).toEqual({ entries: [entry()], toSend: [entry()] })
  })
  it('AC-6 takes the account book and sends nothing when this device is empty', () => {
    expect(joinBooks([], [remote()])).toEqual({ entries: [entry()], toSend: [] })
  })
  it('AC-6 joins two empty books into an empty one', () => {
    expect(joinBooks([], [])).toEqual({ entries: [], toSend: [] })
  })
})

describe('latestUpdate', () => {
  const early = '2026-02-01T00:00:00.000Z'
  const late = '2026-02-02T00:00:00.000Z'

  it('AC-2 stays null when nothing has ever arrived', () => {
    expect(latestUpdate([], null)).toBeNull()
  })
  it('AC-2 keeps the previous mark when nothing new arrives', () => {
    expect(latestUpdate([], early)).toBe(early)
  })
  it('AC-2 takes the newest time, whatever the order, removed lines included', () => {
    expect(latestUpdate([remote({}, true, late), remote({ id: 'b' }, false, early)], null)).toBe(late)
  })
  it('AC-2 never moves the mark backwards', () => {
    expect(latestUpdate([remote({}, false, early)], late)).toBe(late)
  })
})

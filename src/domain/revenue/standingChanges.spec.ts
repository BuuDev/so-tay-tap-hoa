// Which lines of a change may still be taken back: only those nobody touched since.
import { describe, expect, it } from 'vitest'
import { unmergeEntries } from './backup'
import type { Entry } from './entry'
import { diffBook, standingChanges } from './sync'

const entry = (id: string, over: Partial<Entry> = {}): Entry => ({
  id,
  date: '2026-03-05',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})
const A = entry('a')
const B = entry('b')
const C = entry('c')
const B2 = { ...B, amount: 2 }

describe('standingChanges', () => {
  it.each([
    ['nothing was changed', [A], []],
    ['there is neither a book nor a change', [], []],
  ])('is empty when %s', (_name, current, changes) => {
    expect(standingChanges(current, changes)).toEqual([])
  })
  it('keeps an entry that is still as the change left it, also as an equal copy', () => {
    const change = { id: 'b', entry: B2 }
    expect(standingChanges([A, { ...B2 }], [change])).toEqual([change])
  })
  it.each<Partial<Entry>>([
    { amount: 3 },
    { date: '2026-03-06' },
    { method: 'transfer' },
    { note: 'gạo' },
    { scope: 'month' },
  ])('leaves out an entry changed since to %j', (over) => {
    expect(standingChanges([{ ...B2, ...over }], [{ id: 'b', entry: B2 }])).toEqual([])
  })
  it('leaves out an entry removed since', () => {
    expect(standingChanges([A], [{ id: 'b', entry: B2 }])).toEqual([])
  })
  it('keeps a removal while the entry is still gone, and leaves it out once it is written again', () => {
    const removal = { id: 'b', entry: null }
    expect(standingChanges([A], [removal])).toEqual([removal])
    expect(standingChanges([], [removal])).toEqual([removal])
    expect(standingChanges([A, B], [removal])).toEqual([])
  })
  it('judges each entry by itself, and never names one the change did not touch', () => {
    const changes = [
      { id: 'a', entry: A },
      { id: 'b', entry: B2 },
      { id: 'c', entry: null },
    ]
    expect(standingChanges([entry('z'), { ...A, note: 'sau' }, B2], changes)).toEqual([changes[1], changes[2]])
  })
  it('alters neither the book nor the changes it is given', () => {
    const current = [A, B2]
    const changes = [
      { id: 'b', entry: B2 },
      { id: 'a', entry: null },
    ]
    const copy = structuredClone({ current, changes })
    standingChanges(current, changes)
    expect({ current, changes }).toEqual(copy)
  })
})

describe('taking back only what still stands', () => {
  const before = [A, B]
  const after = [B2, C] // a removed, b changed, c added
  const takeBack = (current: Entry[]) =>
    unmergeEntries(current, standingChanges(current, diffBook(before, after)), before)
  const byId = (list: Entry[]) => [...list].sort((x, y) => x.id.localeCompare(y.id))

  it('puts everything back when nobody touched it', () => {
    expect(byId(takeBack(after))).toEqual([A, B])
  })
  it('keeps what was changed since, for the changed and the added entry alike', () => {
    const b3 = { ...B2, note: 'sau' }
    const c2 = { ...C, amount: 9 }
    expect(byId(takeBack([b3, c2]))).toEqual([A, b3, c2])
  })
  it('does not bring back an entry removed since', () => {
    expect(byId(takeBack([C]))).toEqual([A])
  })
  it('leaves the other entries alone', () => {
    const z = entry('z', { amount: 7 })
    expect(byId(takeBack([...after, z]))).toEqual([A, B, z])
  })
})

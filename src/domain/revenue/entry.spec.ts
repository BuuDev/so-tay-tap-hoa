// Changing, removing and picking entries of the book.
import { describe, expect, it } from 'vitest'
import { entriesOn, replaceEntry, withoutEntry, type Entry } from './entry'

const entry = (id: string, over: Partial<Entry> = {}): Entry => ({
  id,
  date: '2026-03-05',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})
const BOOK = Object.freeze([entry('a'), entry('b'), entry('c')]) as Entry[]

describe('replaceEntry', () => {
  it('puts the changed entry where the old one stood', () => {
    const changed = entry('b', { amount: 1, method: 'transfer', note: 'gạo', date: '2026-03-06' })
    expect(replaceEntry(BOOK, changed)).toEqual([entry('a'), changed, entry('c')])
  })
  it('leaves the list it was given as it was', () => {
    replaceEntry(BOOK, entry('b', { amount: 1 }))
    expect(BOOK[1]).toEqual(entry('b'))
  })
})

describe('withoutEntry', () => {
  it('takes out that entry only', () => {
    expect(withoutEntry(BOOK, 'b')).toEqual([entry('a'), entry('c')])
    expect(BOOK).toHaveLength(3)
  })
  it('changes nothing for an id the book does not have', () => {
    expect(withoutEntry(BOOK, 'x')).toEqual(BOOK)
    expect(withoutEntry([], 'x')).toEqual([])
  })
})

describe('entriesOn', () => {
  it('gives every entry of that day, and none of another', () => {
    const day = [entry('a'), entry('b', { method: 'transfer' })]
    const others = [entry('c', { date: '2026-03-04' }), entry('d', { date: '2025-03-05' })]
    expect(entriesOn([...others, ...day], '2026-03-05')).toEqual(day)
  })
  it('leaves out the whole-month total dated that day', () => {
    const book = [entry('a', { date: '2026-03-31' }), entry('m', { date: '2026-03-31', scope: 'month' })]
    expect(entriesOn(book, '2026-03-31').map((e) => e.id)).toEqual(['a'])
  })
  it('is empty for a day with nothing written', () => {
    expect(entriesOn(BOOK, '2026-03-06')).toEqual([])
    expect(entriesOn([], '2026-03-05')).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'
import { unmergeEntries } from './backup'
import type { Entry } from './entry'

const entry = (id: string, amount: number): Entry => ({ id, date: '2026-03-05', amount, method: 'cash', note: '' })
const byId = (entries: Entry[]) => [...entries].sort((a, b) => a.id.localeCompare(b.id))

describe('unmergeEntries', () => {
  it('puts a changed entry back and drops one that was not there', () => {
    const before = [entry('a', 1), entry('z', 5)]
    const incoming = [entry('a', 9), entry('b', 2)]
    const current = [entry('a', 9), entry('z', 5), entry('b', 2)]
    expect(byId(unmergeEntries(current, incoming, before))).toEqual(before)
  })
  it('leaves entries the backup did not hold as they are now', () => {
    const before = [entry('y', 1), entry('z', 5)]
    const current = [entry('z', 6), entry('b', 2), entry('later', 7)]
    // "z" was edited and "y" removed after the restore; neither was in the file.
    expect(byId(unmergeEntries(current, [entry('b', 2)], before))).toEqual([entry('later', 7), entry('z', 6)])
  })
  it('changes nothing for a backup without entries', () => {
    expect(unmergeEntries([entry('a', 1)], [], [entry('a', 3)])).toEqual([entry('a', 1)])
  })
  it('empties a book that was empty before', () => {
    expect(unmergeEntries([entry('a', 1)], [entry('a', 1)], [])).toEqual([])
  })
  it('does not modify what it is given', () => {
    const lists = [[entry('a', 9), entry('b', 2)], [entry('a', 9), entry('b', 2)], [entry('a', 1)]] as const
    const copies = JSON.stringify(lists)
    unmergeEntries([...lists[0]], [...lists[1]], [...lists[2]])
    expect(JSON.stringify(lists)).toBe(copies)
  })
})

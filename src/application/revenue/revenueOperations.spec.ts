// Removing an entry, the total of a month, and copying a notebook in. Runs in node, with in-memory ports.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings, type Settings } from '../../domain/settings/settings'
import { Messages } from '../settings/Messages'
import { ShopSettings } from '../settings/ShopSettings'
import { Book } from './Book'
import { RecordMonthTotal } from './RecordMonthTotal'
import { RemoveEntry } from './RemoveEntry'
import { SaveNotebookTotal } from './SaveNotebookTotal'
import { WriteNotebookCell } from './WriteNotebookCell'

const entry = (id: string, over: Partial<Entry> = {}): Entry => ({
  id,
  date: '2026-03-05',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})
const sorted = (list: Entry[]) => [...list].sort((a, b) => a.id.localeCompare(b.id))

const open = (entries: Entry[] = [], notebookTotals: Record<string, number> = {}) => {
  const disk = { entries: [...entries], settings: { ...normalizeSettings(null), notebookTotals }, broken: false }
  const write = (change: () => void) => {
    if (disk.broken) throw new Error('cannot write')
    change()
  }
  const messages = new Messages()
  const book = new Book(
    { load: () => [...disk.entries], save: (next) => write(() => (disk.entries = [...next])) },
    messages,
  )
  const settings = new ShopSettings(
    {
      load: () => structuredClone(disk.settings),
      save: (next: Settings) => write(() => (disk.settings = JSON.parse(JSON.stringify(next)) as Settings)),
    },
    messages,
  )
  /** What the screens show, once it is known to be what is stored. */
  const shown = () => {
    expect(sorted(disk.entries)).toEqual(sorted(book.entries.value))
    return sorted(book.entries.value)
  }
  return { disk, messages, book, settings, shown }
}

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
afterEach(() => vi.useRealTimers())

describe('RemoveEntry', () => {
  it('takes out that entry only, and can be taken back', () => {
    const { messages, book, shown } = open([entry('a'), entry('b', { note: 'gạo' }), entry('c')])
    expect(new RemoveEntry(book).execute('b', 'Đã xoá.')).toBe(true)
    expect(shown()).toEqual([entry('a'), entry('c')])
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: 'Đã xoá.' })
    messages.toast.value?.undo?.()
    expect(shown()).toEqual([entry('a'), entry('b', { note: 'gạo' }), entry('c')])
  })
  it('keeps the entry and says so when the device cannot save', () => {
    const { disk, messages, book, shown } = open([entry('a')])
    disk.broken = true
    expect(new RemoveEntry(book).execute('a', 'Đã xoá.')).toBe(false)
    expect(shown()).toEqual([entry('a')])
    expect(messages.toast.value?.kind).toBe('error')
  })
  it('taken back does not lose an entry that came from another device meanwhile', () => {
    const { messages, book, shown } = open([entry('a'), entry('b')])
    new RemoveEntry(book).execute('b', 'Đã xoá.')
    const undo = messages.toast.value?.undo
    book.receive([...book.entries.value, entry('z', { amount: 7 })])
    undo?.()
    expect(shown()).toEqual([entry('a'), entry('b'), entry('z', { amount: 7 })])
  })
})

describe('RecordMonthTotal', () => {
  const day = entry('day', { date: '2026-03-31' })
  const april = entry('thang-2026-04-cash', { date: '2026-04-30', scope: 'month' })
  const totals = (list: Entry[]) =>
    list.filter((e) => e.scope === 'month' && e.date.startsWith('2026-03')).map((e) => [e.method, e.amount])

  it('writes one total by method, and keeps the days and the other months', () => {
    const { messages, book, shown } = open([day, april])
    expect(new RecordMonthTotal(book).execute('2026-03', { cash: 5_000_000, transfer: 2_000_000 }, 'xong')).toBe(true)
    expect(totals(shown()).sort()).toEqual([
      ['cash', 5_000_000],
      ['transfer', 2_000_000],
    ])
    expect(shown()).toEqual(expect.arrayContaining([day, april]))
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: 'xong' })
  })
  it('takes the place of the one that was there, and can be taken back', () => {
    const { messages, book, shown } = open([day, april])
    const record = new RecordMonthTotal(book)
    record.execute('2026-03', { cash: 5_000_000, transfer: 2_000_000 }, 'xong')
    record.execute('2026-03', { cash: 1_000, transfer: 0 }, 'xong')
    expect(totals(shown())).toEqual([['cash', 1_000]])
    messages.toast.value?.undo?.()
    expect(totals(shown()).sort()).toEqual([
      ['cash', 5_000_000],
      ['transfer', 2_000_000],
    ])
  })
  it('changes nothing and says so when the device cannot save', () => {
    const { disk, messages, book, shown } = open([day])
    disk.broken = true
    expect(new RecordMonthTotal(book).execute('2026-03', { cash: 1, transfer: 0 }, 'xong')).toBe(false)
    expect(shown()).toEqual([day])
    expect(messages.toast.value?.kind).toBe('error')
  })
})

describe('WriteNotebookCell', () => {
  const others = [
    entry('t', { method: 'transfer' }),
    entry('d', { date: '2026-03-06' }),
    entry('m', { date: '2026-03-05', scope: 'month' }),
  ]
  const cell = (list: Entry[]) => list.filter((e) => !others.some((o) => o.id === e.id))

  it('writes the sum of the figures as one entry, in place of what that box had', () => {
    const { messages, book, shown } = open([...others, entry('a'), entry('b')])
    expect(new WriteNotebookCell(book).execute('2026-03-05', 'cash', [500_000, 300_000])).toBe(true)
    expect(cell(shown())).toMatchObject([{ date: '2026-03-05', method: 'cash', amount: 800_000 }])
    expect(shown()).toEqual(expect.arrayContaining(others))
    expect(messages.toast.value).toBeNull()
  })
  it('empties the box when there is no figure', () => {
    const { book, shown } = open([...others, entry('a')])
    expect(new WriteNotebookCell(book).execute('2026-03-05', 'cash', [])).toBe(true)
    expect(shown()).toEqual(sorted(others))
  })
  it('changes nothing and says so when the device cannot save', () => {
    const { disk, messages, book, shown } = open([entry('a')])
    disk.broken = true
    expect(new WriteNotebookCell(book).execute('2026-03-05', 'cash', [1])).toBe(false)
    expect(shown()).toEqual([entry('a')])
    expect(messages.toast.value?.kind).toBe('error')
  })
})

describe('SaveNotebookTotal', () => {
  it('keeps the total of that month, and 0 takes it away', () => {
    const { disk, messages, settings } = open([], { '2026-02': 7 })
    const save = new SaveNotebookTotal(settings)
    expect(save.execute('2026-03', 5_000_000)).toBe(true)
    expect(settings.current.notebookTotals).toEqual({ '2026-02': 7, '2026-03': 5_000_000 })
    expect(disk.settings.notebookTotals).toEqual({ '2026-02': 7, '2026-03': 5_000_000 })
    expect(save.execute('2026-03', 0)).toBe(true)
    expect(disk.settings.notebookTotals).toEqual({ '2026-02': 7 })
    expect(messages.toast.value?.kind).not.toBe('ok')
  })
  it('keeps the old one and says so when the device cannot save', () => {
    const { disk, messages, settings } = open([], { '2026-03': 7 })
    disk.broken = true
    expect(new SaveNotebookTotal(settings).execute('2026-03', 9)).toBe(false)
    expect(settings.current.notebookTotals).toEqual({ '2026-03': 7 })
    expect(messages.toast.value?.kind).toBe('error')
  })
})

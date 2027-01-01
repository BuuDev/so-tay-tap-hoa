// "Lấy lại" after each change to the book that offers it. Runs in node, with in-memory ports.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { diffBook } from '../../domain/revenue'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings } from '../../domain/settings/settings'
import { Messages } from '../settings/Messages'
import { ShopSettings } from '../settings/ShopSettings'
import { Book } from './Book'
import { MarkDayOff } from './MarkDayOff'
import { RecordEntry } from './RecordEntry'
import { RecordMonthTotal } from './RecordMonthTotal'
import { RemoveEntry } from './RemoveEntry'
import { RemoveMonthTotal } from './RemoveMonthTotal'

const entry = (id: string, over: Partial<Entry> = {}): Entry => ({
  id,
  date: '2026-03-05',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})
const total = (method: Entry['method'], amount: number): Entry =>
  entry(`thang-2026-03-${method}`, { date: '2026-03-31', method, amount, scope: 'month' })

const A = entry('a')
const B = entry('b', { amount: 200_000, note: 'gạo' })
const C = entry('c', { date: '2026-03-06' })
const CASH = total('cash', 5_000_000)
const TRANSFER = total('transfer', 2_000_000)
// What is changed stands in the middle, so a line put back at the end would show.
const BOOK = [A, B, CASH, TRANSFER, C]
const MINE = entry('mine', { amount: 7 })
const THEIRS = entry('theirs', { amount: 8 })

const open = (entries: Entry[] = BOOK) => {
  const disk = { entries: [...entries], broken: false }
  const messages = new Messages()
  const book = new Book(
    {
      load: () => [...disk.entries],
      save: (next) => {
        if (disk.broken) throw new Error('cannot write')
        disk.entries = [...next]
      },
    },
    messages,
  )
  /** What keeping the book in step is told of: the ids, and whether each was written or removed. */
  const told: [string, 'written' | 'removed'][] = []
  book.onChanged((before, after) => {
    for (const { id, entry } of diffBook(before, after)) told.push([id, entry ? 'written' : 'removed'])
  })
  return { disk, messages, book, told }
}

/** The form, as a person uses it to change an entry. */
const recordIn = (book: Book) =>
  new RecordEntry(
    book,
    new MarkDayOff(new ShopSettings({ load: () => normalizeSettings(null), save: () => {} }, new Messages())),
    { newId: () => 'new', below: () => 0 },
  )

type Change = (book: Book) => void
const CHANGES: [string, Change, touched: [string, 'written' | 'removed'][]][] = [
  ['removing an entry', (book) => new RemoveEntry(book).execute('b', 'xong'), [['b', 'written']]],
  [
    'changing an entry',
    (book) =>
      book.commit(
        book.entries.value.map((e) => (e.id === 'b' ? { ...e, amount: 1 } : e)),
        'xong',
        true,
      ),
    [['b', 'written']],
  ],
  [
    'changing an entry in the form',
    (book) => recordIn(book).execute({ id: 'b', date: B.date, amount: 1, method: 'transfer', note: 'chị Tư' }, 'xong'),
    [['b', 'written']],
  ],
  [
    'writing the total of a month over another',
    (book) => new RecordMonthTotal(book).execute('2026-03', { cash: 1_000, transfer: 0 }, 'xong'),
    [
      [CASH.id, 'written'],
      [TRANSFER.id, 'written'],
    ],
  ],
  [
    'removing the total of a month',
    (book) => new RemoveMonthTotal(book).execute('2026-03', 'xong'),
    [
      [CASH.id, 'written'],
      [TRANSFER.id, 'written'],
    ],
  ],
]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe.each(CHANGES)('"Lấy lại" after %s', (_name, change, touched) => {
  it('puts the book back as it was, every line in its old place', () => {
    const { disk, messages, book } = open()
    change(book)
    expect(book.entries.value).not.toEqual(BOOK)
    messages.toast.value?.undo?.()
    expect(book.entries.value).toEqual(BOOK)
    expect(disk.entries).toEqual(BOOK)
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: { code: 'undone' } })
  })
  it('keeps what was written here and what came from the account since', () => {
    const { disk, messages, book } = open()
    change(book)
    const undo = messages.toast.value?.undo
    book.commit([...book.entries.value, MINE], 'khác')
    // The other device added one line, changed one and removed one.
    const changedThere = { ...A, amount: 999 }
    book.receive([
      ...book.entries.value.filter((e) => e.id !== 'c').map((e) => (e.id === 'a' ? changedThere : e)),
      THEIRS,
    ])
    undo?.()
    const isNew = (e: Entry) => e.id === 'mine' || e.id === 'theirs'
    expect(book.entries.value.filter((e) => !isNew(e))).toEqual([changedThere, B, CASH, TRANSFER])
    expect(book.entries.value.filter(isNew)).toEqual(expect.arrayContaining([MINE, THEIRS]))
    expect(disk.entries).toEqual(book.entries.value)
  })
  it('tells whoever keeps the account in step only of the lines it put back', () => {
    const { messages, book, told } = open()
    change(book)
    const undo = messages.toast.value?.undo
    book.receive([...book.entries.value, THEIRS])
    told.length = 0
    undo?.()
    expect([...told].sort()).toEqual([...touched].sort())
  })
  it('changes nothing when the device cannot save, says so, and can be pressed again', () => {
    const { disk, messages, book, told } = open()
    change(book)
    const undo = messages.toast.value?.undo
    book.commit([...book.entries.value, MINE], 'khác')
    const before = [...book.entries.value]
    told.length = 0
    disk.broken = true
    undo?.()
    for (let again = 0; again < 2; again++) {
      expect(book.entries.value).toEqual(before)
      expect(disk.entries).toEqual(before)
      expect(told).toEqual([])
      expect(messages.toast.value).toMatchObject({ kind: 'error', text: { code: 'save-failed' } })
      expect(messages.toast.value?.undo).toBeTypeOf('function')
      expect(messages.toast.value?.undoKind ?? 'change').toBe('change')
      messages.toast.value?.undo?.()
    }
    disk.broken = false
    messages.toast.value?.undo?.()
    expect(book.entries.value).toEqual([...BOOK, MINE])
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: { code: 'undone' } })
  })
})

describe('"Lấy lại" after writing the first total of a month', () => {
  it('takes that total out again, and nothing else', () => {
    const { messages, book, told } = open([A, C])
    new RecordMonthTotal(book).execute('2026-03', { cash: 5, transfer: 0 }, 'xong')
    const undo = messages.toast.value?.undo
    book.receive([...book.entries.value, THEIRS])
    told.length = 0
    undo?.()
    expect(book.entries.value).toEqual([A, C, THEIRS])
    expect(told).toEqual([[CASH.id, 'removed']])
  })
})

// Writing an entry from the form, new or changed. Runs in node, with in-memory ports.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { diffBook, type BookChange } from '../../domain/revenue'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings, type Settings } from '../../domain/settings/settings'
import { Messages } from '../settings/Messages'
import { ShopSettings } from '../settings/ShopSettings'
import { Book } from './Book'
import { MarkDayOff } from './MarkDayOff'
import { RecordEntry } from './RecordEntry'

const old: Entry = { id: 'old', date: '2026-03-05', amount: 100_000, method: 'cash', note: 'gạo' }
const typed = { date: '2026-03-05', amount: 250_000, method: 'transfer' as const, note: 'chị Tư' }

const open = (entries: Entry[] = [], daysOff: string[] = []) => {
  const disk = { entries: [...entries], settings: { ...normalizeSettings(null), daysOff }, broken: false }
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
  let made = 0
  const random = { newId: vi.fn(() => `from-port-${++made}`), below: () => 0 }
  const record = new RecordEntry(book, new MarkDayOff(settings), random)
  return { disk, messages, book, settings, random, record }
}

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
afterEach(() => vi.useRealTimers())

describe('a new entry', () => {
  it('is added and saved under an id from the port', () => {
    const { disk, messages, book, record } = open([old])
    expect(record.execute(typed, 'đã ghi')).toBe(true)
    const added = { id: 'from-port-1', ...typed }
    expect(book.entries.value).toHaveLength(2)
    expect(book.entries.value).toEqual(expect.arrayContaining([old, added]))
    expect(disk.entries).toEqual(expect.arrayContaining([old, added]))
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: 'đã ghi' })
  })
  it('offers no "Lấy lại"', () => {
    const { messages, record } = open([old])
    record.execute(typed, 'đã ghi')
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: 'đã ghi' })
    expect(messages.toast.value?.undo).toBeUndefined()
  })
  it('gets its own id every time', () => {
    const { book, record } = open()
    record.execute(typed, 'ok')
    record.execute(typed, 'ok')
    expect(new Set(book.entries.value.map((e) => e.id))).toEqual(new Set(['from-port-1', 'from-port-2']))
  })
  it('is not in the book when the device cannot save, and the person is told', () => {
    const { disk, messages, book, settings, record } = open([old], ['2026-03-05'])
    disk.broken = true
    expect(record.execute(typed, 'đã ghi')).toBe(false)
    expect(book.entries.value).toEqual([old])
    expect(settings.current.daysOff).toEqual(['2026-03-05'])
    expect(messages.toast.value?.kind).toBe('error')
  })
})

describe('a changed entry', () => {
  it('keeps its id and its place, and asks for no new id', () => {
    const next: Entry = { ...old, id: 'next' }
    const { disk, book, random, record } = open([old, next])
    expect(record.execute({ ...typed, id: 'old' }, 'đã lưu')).toBe(true)
    expect(book.entries.value).toEqual([{ id: 'old', ...typed }, next])
    expect(disk.entries).toEqual([{ id: 'old', ...typed }, next])
    expect(random.newId).not.toHaveBeenCalled()
  })
  it.each<[string, Partial<Entry>]>([
    ['amount', { amount: 1 }],
    ['way of being paid', { method: 'transfer' }],
    ['note', { note: 'chị Tư' }],
    ['note, now empty,', { note: '' }],
  ])('can be taken back when only its %s was changed', (_name, change) => {
    const { disk, messages, book, record } = open([old])
    record.execute({ ...old, ...change }, 'đã lưu')
    expect(book.entries.value).toEqual([{ ...old, ...change }])
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: 'đã lưu' })
    expect(messages.toast.value?.undo).toBeTypeOf('function')
    expect(messages.toast.value?.undoKind ?? 'change').toBe('change')
    messages.toast.value?.undo?.()
    expect(book.entries.value).toEqual([old])
    expect(disk.entries).toEqual([old])
  })
  it('goes back one change, not to the first value, when it was changed twice', () => {
    const { book, messages, record } = open([old])
    record.execute({ ...old, amount: 1 }, 'đã lưu')
    record.execute({ ...old, amount: 2 }, 'đã lưu')
    messages.toast.value?.undo?.()
    expect(book.entries.value).toEqual([{ ...old, amount: 1 }])
  })
  it('offers no "Lấy lại" when the device could not save the change', () => {
    const { disk, messages, book, record } = open([old])
    disk.broken = true
    expect(record.execute({ ...typed, id: 'old' }, 'đã lưu')).toBe(false)
    expect(book.entries.value).toEqual([old])
    expect(messages.toast.value?.kind).toBe('error')
    expect(messages.toast.value?.undo).toBeUndefined()
  })
})

describe('a day marked as closed', () => {
  it.each([
    ['a new entry', undefined],
    ['a changed entry', 'old'],
  ])('is no longer closed after %s on it', (_name, id) => {
    const { disk, settings, record } = open([old], ['2026-03-04', '2026-03-05'])
    record.execute({ ...typed, id }, 'ok')
    expect(settings.current.daysOff).toEqual(['2026-03-04'])
    expect(disk.settings.daysOff).toEqual(['2026-03-04'])
  })
})

describe('an entry removed on another device while it is being changed here', () => {
  it('is written again, or not said to be saved', () => {
    const { disk, messages, book, record } = open([old])
    book.receive([])
    const result = record.execute({ ...typed, id: 'old' }, 'Đã lưu thay đổi')
    if (book.entries.value.length > 0) {
      expect(book.entries.value).toMatchObject([typed])
      expect(disk.entries).toMatchObject([typed])
    } else {
      expect(result).toBe(false)
      expect(messages.toast.value?.kind).not.toBe('ok')
    }
  })
  it('keeps its id, so the account takes it as a change to that entry', () => {
    const other: Entry = { ...old, id: 'other' }
    const { disk, book, random, record } = open([old, other])
    book.receive([other])
    const told: BookChange[] = []
    book.onChanged((before, after) => told.push(...diffBook(before, after)))
    expect(record.execute({ ...typed, id: 'old' }, 'Đã lưu thay đổi')).toBe(true)
    const written = { id: 'old', ...typed }
    expect(book.entries.value).toHaveLength(2)
    expect(book.entries.value).toEqual(expect.arrayContaining([other, written]))
    expect(disk.entries).toEqual(book.entries.value)
    expect(told).toEqual([{ id: 'old', entry: written }])
    expect(random.newId).not.toHaveBeenCalled()
  })
  it('is gone again after "Lấy lại", and only that entry is told to the account', () => {
    const other: Entry = { ...old, id: 'other' }
    const theirs: Entry = { ...old, id: 'theirs' }
    const { disk, messages, book, record } = open([old, other])
    book.receive([other])
    record.execute({ ...typed, id: 'old' }, 'Đã lưu thay đổi')
    const undo = messages.toast.value?.undo
    expect(undo).toBeTypeOf('function')
    book.receive([...book.entries.value, theirs])
    const told: BookChange[] = []
    book.onChanged((before, after) => told.push(...diffBook(before, after)))
    undo?.()
    expect(book.entries.value).toEqual([other, theirs])
    expect(disk.entries).toEqual([other, theirs])
    expect(told).toEqual([{ id: 'old', entry: null }])
  })
})

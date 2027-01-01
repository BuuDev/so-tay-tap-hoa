// Changing an entry on a day marked as closed: the mark goes with the change and comes back with "Lấy lại".
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { diffBook, type BookChange } from '../../domain/revenue'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings, sharedSettings, type Settings } from '../../domain/settings/settings'
import { Messages } from '../settings/Messages'
import { ShopSettings } from '../settings/ShopSettings'
import { Book } from './Book'
import { MarkDayOff } from './MarkDayOff'
import { RecordEntry } from './RecordEntry'

const DAY = '2026-03-05'
const OTHER_DAY = '2026-03-04'
const old: Entry = { id: 'old', date: DAY, amount: 100_000, method: 'cash', note: 'gạo' }
const changed: Entry = { ...old, amount: 250_000 }

/** The book and the settings are saved apart, so either can fail alone. */
const open = (daysOff: string[]) => {
  const disk = { entries: [old], settings: { ...normalizeSettings(null), daysOff } }
  const broken = { book: false, settings: false }
  /** How many times each port was asked to save. */
  const saves = { book: 0, settings: 0 }
  const messages = new Messages()
  const book = new Book(
    {
      load: () => [...disk.entries],
      save: (next) => {
        saves.book++
        if (broken.book) throw new Error('cannot write the book')
        disk.entries = [...next]
      },
    },
    messages,
  )
  const settings = new ShopSettings(
    {
      load: () => structuredClone(disk.settings),
      save: (next: Settings) => {
        saves.settings++
        if (broken.settings) throw new Error('cannot write the settings')
        disk.settings = JSON.parse(JSON.stringify(next)) as Settings
      },
    },
    messages,
  )
  const record = new RecordEntry(book, new MarkDayOff(settings), { newId: () => 'new', below: () => 0 })
  const undo = () => {
    const takeBack = messages.toast.value?.undo
    if (!takeBack) throw new Error('No "Lấy lại"')
    takeBack()
  }
  /** What is on screen and what is saved must always be the same. */
  const now = () => {
    expect(disk.entries).toEqual(book.entries.value)
    expect(disk.settings.daysOff).toEqual(settings.current.daysOff)
    return { entries: [...book.entries.value], daysOff: [...settings.current.daysOff].sort() }
  }
  return { broken, saves, messages, book, settings, record, undo, now }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('"Lấy lại" after changing an entry on a closed day', () => {
  it('brings back both the entry and the mark', () => {
    const { messages, record, undo, now } = open([OTHER_DAY, DAY])
    record.execute(changed, 'đã lưu')
    expect(now()).toEqual({ entries: [changed], daysOff: [OTHER_DAY] })
    undo()
    expect(now()).toEqual({ entries: [old], daysOff: [OTHER_DAY, DAY] })
    expect(messages.toast.value).toMatchObject({ kind: 'ok', text: { code: 'undone' } })
  })
  it('tells whoever keeps the account in step that the mark is back', () => {
    const { settings, record, undo } = open([DAY])
    record.execute(changed, 'đã lưu')
    const told = vi.fn()
    settings.onShopChanged(told)
    undo()
    expect(told).toHaveBeenCalledTimes(1)
  })
  it('marks nothing when the day was not closed', () => {
    const { record, undo, now } = open([OTHER_DAY])
    record.execute(changed, 'đã lưu')
    undo()
    expect(now()).toEqual({ entries: [old], daysOff: [OTHER_DAY] })
  })
})

describe('the mark of a closed day when the device cannot save', () => {
  it('stays when the change itself is not saved', () => {
    const { broken, messages, record, now } = open([DAY])
    broken.book = true
    expect(record.execute(changed, 'đã lưu')).toBe(false)
    expect(now()).toEqual({ entries: [old], daysOff: [DAY] })
    expect(messages.toast.value?.kind).toBe('error')
  })
  it('stays away when "Lấy lại" cannot write the book, and both come back once it can', () => {
    const { broken, messages, record, undo, now } = open([DAY])
    record.execute(changed, 'đã lưu')
    broken.book = true
    for (let again = 0; again < 2; again++) {
      undo()
      expect(now()).toEqual({ entries: [changed], daysOff: [] })
      expect(messages.toast.value).toMatchObject({ kind: 'error', text: { code: 'save-failed' } })
    }
    broken.book = false
    undo()
    expect(now()).toEqual({ entries: [old], daysOff: [DAY] })
  })
  it('does not leave the entry back without its mark when the mark cannot be saved', () => {
    const { broken, messages, record, undo, now } = open([DAY])
    record.execute(changed, 'đã lưu')
    broken.settings = true
    undo()
    expect(now()).toEqual({ entries: [changed], daysOff: [] })
    expect(messages.toast.value).toMatchObject({ kind: 'error', text: { code: 'save-failed' } })
    broken.settings = false
    undo()
    expect(now()).toEqual({ entries: [old], daysOff: [DAY] })
  })
  it('stays when another device had put it back before a "Lấy lại" that cannot write the book', () => {
    const { broken, settings, record, undo, now } = open([DAY])
    record.execute(changed, 'đã lưu')
    settings.receive({ ...sharedSettings(settings.current), daysOff: [DAY] })
    broken.book = true
    undo()
    expect(now()).toEqual({ entries: [changed], daysOff: [DAY] })
  })
})

describe('"Lưu thay đổi" with nothing changed', () => {
  // The day is closed and has an entry: the mark can come from another device after the entry was written.
  it.each([
    ['as it was', old],
    ['with only spaces around the note', { ...old, note: ' gạo ' }],
  ])('keeps the entry and the mark of a closed day, %s', (_name, typed) => {
    const { messages, record, now } = open([OTHER_DAY, DAY])
    expect(record.execute({ ...typed }, 'đã lưu')).toBe(true)
    expect(now()).toEqual({ entries: [old], daysOff: [OTHER_DAY, DAY] })
    expect(messages.toast.value?.undo).toBeUndefined()
  })
  it.each([
    ['a closed day', [DAY]],
    ['an open day', []],
  ])('tells whoever keeps the account in step nothing, on %s', (_name, daysOff) => {
    const { book, settings, record } = open(daysOff)
    const changes: BookChange[] = []
    const toldOfShop = vi.fn()
    book.onChanged((before, after) => changes.push(...diffBook(before, after)))
    settings.onShopChanged(toldOfShop)
    record.execute({ ...old }, 'đã lưu')
    expect(toldOfShop).not.toHaveBeenCalled()
    expect(changes).toEqual([])
  })
  it.each([
    ['a closed day', [DAY]],
    ['an open day', []],
  ])('asks no port to save, on %s', (_name, daysOff) => {
    const { saves, record } = open(daysOff)
    record.execute({ ...old }, 'đã lưu')
    expect(saves).toEqual({ book: 0, settings: 0 })
  })
  it('reports no failure on a device that cannot save: there was nothing to save', () => {
    const { broken, messages, record, now } = open([DAY])
    broken.book = broken.settings = true
    expect(record.execute({ ...old }, 'đã lưu')).toBe(true)
    expect(messages.toast.value?.kind).not.toBe('error')
    expect(now()).toEqual({ entries: [old], daysOff: [DAY] })
  })
  it('offers no "Lấy lại" and leaves the entry as it is', () => {
    const { messages, record, now } = open([])
    expect(record.execute({ ...old }, 'đã lưu')).toBe(true)
    expect(now()).toEqual({ entries: [old], daysOff: [] })
    expect(messages.toast.value?.undo).toBeUndefined()
  })
  it('does not keep offering to take back the change before it', () => {
    const { messages, record } = open([])
    record.execute(changed, 'đã lưu')
    expect(messages.toast.value?.undo).toBeTypeOf('function')
    record.execute({ ...changed }, 'đã lưu')
    expect(messages.toast.value?.undo).toBeUndefined()
  })
})

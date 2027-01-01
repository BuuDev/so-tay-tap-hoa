import { diffBook, replaceEntry } from '../../domain/revenue'
import type { RandomSource } from '../ports'
import type { Book } from './Book'
import type { MarkDayOff } from './MarkDayOff'
import type { EntryDraft } from './TodayDraft'

/** Writes what was typed in the form to the book: a new entry, or a change to one already there. */
export class RecordEntry {
  constructor(
    private readonly book: Book,
    private readonly markDayOff: MarkDayOff,
    private readonly random: RandomSource,
  ) {}

  /**
   * Returns false (and reports) when the save fails; otherwise says `okText`. Give `id` to change that entry.
   * An entry removed on another device while it was being changed here is written again: the person means to keep it.
   * A day with money is no longer a closed one, so its mark goes too.
   * A change can be taken back, mark included; a new entry cannot.
   * A change that changed nothing is not written at all, so the mark of a closed day stays too.
   */
  execute(typed: EntryDraft & { date: string; id?: string }, okText: string): boolean {
    const { date, amount, method } = typed
    const entry = { id: typed.id ?? this.random.newId(), date, amount, method, note: typed.note.trim() }
    const before = this.book.entries.value
    const isThere = before.some((e) => e.id === entry.id)
    const after = isThere ? replaceEntry(before, entry) : [...before, entry]
    if (diffBook(before, after).length === 0) {
      this.book.reportUnchanged(okText)
      return true
    }
    const mark = {
      isUndone: () => this.markDayOff.isOff(date),
      undo: () => this.markDayOff.execute(date, true),
      redo: () => this.markDayOff.execute(date, false),
    }
    if (!this.book.commit(after, okText, typed.id !== undefined, this.markDayOff.isOff(date) ? mark : undefined))
      return false
    this.markDayOff.execute(date, false)
    return true
  }
}

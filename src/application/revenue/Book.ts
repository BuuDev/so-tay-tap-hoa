import { ref, type Ref } from 'vue'
import { diffBook, standingChanges, unmergeEntries, type BookChange, type Entry } from '../../domain/revenue'
import type { EntryRepository } from '../ports'
import type { Messages } from '../settings/Messages'

export type BookListener = (before: Entry[], after: Entry[]) => void

/** Something outside the book that one change also changed. Both return false when it cannot be saved. */
export interface SideChange {
  /** Whether it is undone already, by another device for one. */
  isUndone: () => boolean
  undo: () => boolean
  redo: () => boolean
}

/** One change to the book, kept to be taken back. */
interface Undoable {
  changes: BookChange[]
  before: Entry[]
  side?: SideChange
}

/** The revenue book on this device. */
export class Book {
  /** Screens read it; changes go through the methods below, which also save them. */
  readonly entries: Ref<Entry[]>
  private readonly listeners: BookListener[] = []

  constructor(
    private readonly repository: EntryRepository,
    private readonly messages: Messages,
  ) {
    this.entries = ref(repository.load())
  }

  /**
   * Calls `listener` after every change a person makes to the book on this device. Whoever keeps the
   * book in step with an account listens here; nobody listens when there is no account.
   */
  onChanged(listener: BookListener): void {
    this.listeners.push(listener)
  }

  /**
   * Every change to the book goes through here or `commitQuietly`, so a failed save is reported instead
   * of lost quietly. With `undoable`, the message offers to take this one change back,
   * together with `side`.
   */
  commit(next: Entry[], okText: string, undoable = false, side?: SideChange): boolean {
    const previous = this.entries.value
    if (!this.commitQuietly(next)) return false
    const undo = () => this.takeBack({ changes: diffBook(previous, next), before: previous, side })
    this.messages.notify('ok', okText, undoable ? undo : undefined)
    return true
  }

  /** Says `okText` for a change that turned out to change nothing: nothing to save, to tell or to take back. */
  reportUnchanged(okText: string): void {
    this.messages.notify('ok', okText)
  }

  /** Saves a change made while typing a whole table in: no message each time, only when the save fails. */
  commitQuietly(next: Entry[]): boolean {
    const previous = this.entries.value
    if (!this.write(next)) {
      this.messages.notifySaveFailed()
      return false
    }
    for (const listener of this.listeners) listener(previous, next)
    return true
  }

  /** Puts in the book as the account has it. Not a person's change: nobody is told, listeners are not called. */
  receive(next: Entry[]): boolean {
    return this.write(next)
  }

  /** Only what was changed: entries written, changed, removed or received since then stay as they are. */
  private takeBack(change: Undoable): void {
    if (this.putBack(change)) this.messages.notifyUndone()
    else this.messages.notifySaveFailed(() => this.takeBack(change))
  }

  private putBack({ changes, before, side }: Undoable): boolean {
    const untouched = standingChanges(this.entries.value, changes)
    if (untouched.length === 0) return true
    // The side change first: it is small, so undoing it is what still works when the book cannot be written.
    const undoesSide = side !== undefined && !side.isUndone()
    if (undoesSide && !side.undo()) return false
    if (this.commitQuietly(unmergeEntries(this.entries.value, untouched, before))) return true
    // Only what was undone here: a side change already undone before this stays so.
    if (undoesSide) side.redo()
    return false
  }

  private write(next: Entry[]): boolean {
    try {
      this.repository.save(next)
    } catch (error) {
      console.error(error)
      return false
    }
    this.entries.value = next
    return true
  }
}

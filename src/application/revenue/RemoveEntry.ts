import { withoutEntry } from '../../domain/revenue'
import type { Book } from './Book'

/** Takes one entry out of the book. */
export class RemoveEntry {
  constructor(private readonly book: Book) {}

  /** Returns false (and reports) when the save fails; otherwise says `okText` and offers to take it back. */
  execute(id: string, okText: string): boolean {
    return this.book.commit(withoutEntry(this.book.entries.value, id), okText, true)
  }
}

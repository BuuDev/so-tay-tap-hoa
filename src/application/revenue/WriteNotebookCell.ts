import { setDayParts, type PaymentMethod } from '../../domain/revenue'
import type { Book } from './Book'

/** Writes one box of the table for copying a notebook in: a day and a method, as the sum of `parts`. */
export class WriteNotebookCell {
  constructor(private readonly book: Book) {}

  /** Says nothing when it works, as it happens at every box; returns false (and reports) when the save fails. */
  execute(date: string, method: PaymentMethod, parts: number[]): boolean {
    return this.book.commitQuietly(setDayParts(this.book.entries.value, date, method, parts))
  }
}

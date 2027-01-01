import { setMonthBulk } from '../../domain/revenue'
import type { Book } from './Book'

/** Takes the whole-month total of a month out of the book. The days written in that month stay. */
export class RemoveMonthTotal {
  constructor(private readonly book: Book) {}

  /** Returns false (and reports) when the save fails; otherwise says `okText` and offers to take it back. */
  execute(yearMonth: string, okText: string): boolean {
    return this.book.commit(setMonthBulk(this.book.entries.value, yearMonth, { cash: 0, transfer: 0 }), okText, true)
  }
}

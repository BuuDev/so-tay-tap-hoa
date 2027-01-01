import { setMonthBulk, type MonthBulk } from '../../domain/revenue'
import type { Book } from './Book'

/** Writes one total for a whole month, in place of the one that was there. The days of that month stay. */
export class RecordMonthTotal {
  constructor(private readonly book: Book) {}

  /** Returns false (and reports) when the save fails; otherwise says `okText` and offers to take it back. */
  execute(yearMonth: string, total: MonthBulk, okText: string): boolean {
    return this.book.commit(setMonthBulk(this.book.entries.value, yearMonth, total), okText, true)
  }
}

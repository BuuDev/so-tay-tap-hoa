import { setNotebookTotal } from '../../domain/revenue'
import type { ShopSettings } from '../settings/ShopSettings'

/** Keeps the total the paper notebook gives for a month, to compare the book against; 0 takes it away. */
export class SaveNotebookTotal {
  constructor(private readonly settings: ShopSettings) {}

  /** Returns false (and reports) when the save fails. */
  execute(yearMonth: string, amount: number): boolean {
    const { notebookTotals } = this.settings.current
    return this.settings.update({ notebookTotals: setNotebookTotal(notebookTotals, yearMonth, amount) })
  }
}

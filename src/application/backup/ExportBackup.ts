import type { Clock } from '../ports'
import type { Book } from '../revenue/Book'
import type { ShopSettings } from '../settings/ShopSettings'

/** The whole book as a backup file: every entry plus the shop's details. */
export class ExportBackup {
  constructor(
    private readonly book: Book,
    private readonly settings: ShopSettings,
    private readonly clock: Clock,
  ) {}

  execute(): string {
    const { shopName, ownerName, taxCode, address, daysOff, notebookTotals } = this.settings.current
    return JSON.stringify(
      {
        app: 'so-doanh-thu',
        exportedAt: this.clock.now().toISOString(),
        shop: { shopName, ownerName, taxCode, address },
        daysOff,
        notebookTotals,
        entries: this.book.entries.value,
      },
      null,
      2,
    )
  }
}

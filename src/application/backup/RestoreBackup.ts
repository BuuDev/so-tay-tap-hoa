import {
  diffBook,
  mergeEntries,
  parseBackup,
  standingChanges,
  unmergeEntries,
  type BookChange,
  type Entry,
} from '../../domain/revenue'
import { SHOP_DETAILS, settingsWithoutRestored, type RestorableSettings } from '../../domain/settings/restoredSettings'
import { normalizeSettings } from '../../domain/settings/settings'
import type { Book } from '../revenue/Book'
import type { Messages } from '../settings/Messages'
import type { ShopSettings } from '../settings/ShopSettings'

/** What one restore changed, and what was there before it. */
interface Restored {
  changes: BookChange[]
  patch: Partial<RestorableSettings>
  before: { entries: Entry[]; settings: RestorableSettings }
}

/** The file is a good backup, but this device could not store it. Nothing was changed. */
export class BackupNotSavedError extends Error {
  constructor() {
    super('backup not saved')
  }
}

/**
 * Adds a backup file to the book. The shop's details come along only where this device has none yet.
 * The message afterwards offers to put back everything the file changed, not only the entries.
 */
export class RestoreBackup {
  constructor(
    private readonly book: Book,
    private readonly settings: ShopSettings,
    private readonly messages: Messages,
  ) {}

  /** Returns how many entries the file held; throws when the file is no backup, and BackupNotSavedError when it cannot be saved. */
  execute(json: string): number {
    const incoming = parseBackup(json)
    const before = { entries: this.book.entries.value, settings: this.touchedNow() }
    const merged = mergeEntries(before.entries, incoming)
    const changes = diffBook(before.entries, merged)
    if (!this.book.commitQuietly(merged)) throw new BackupNotSavedError()
    const patch = this.settingsFrom(JSON.parse(json))
    if (Object.keys(patch).length > 0 && !this.settings.update(patch)) {
      // All of the file or nothing of it: half a backup would be reported as none.
      this.book.commitQuietly(before.entries)
      throw new BackupNotSavedError()
    }
    this.messages.notify(
      'ok',
      { code: 'restored', count: incoming.length, total: merged.length },
      () => this.takeBack({ changes, patch, before }),
      'restore',
    )
    return incoming.length
  }

  /**
   * Only what the file changed: entries and settings written, changed or removed since then stay so.
   * All of it, or nothing.
   */
  private takeBack(restored: Restored): void {
    if (this.putBack(restored)) this.messages.notifyUndone()
    else this.messages.notifySaveFailed(() => this.takeBack(restored), 'restore')
  }

  private putBack({ changes, patch, before }: Restored): boolean {
    const now = this.touchedNow()
    const changesSettings = Object.keys(patch).length > 0
    // Settings first: they are small, so undoing them is what still works when the book cannot be written.
    if (changesSettings && !this.settings.update(settingsWithoutRestored(now, patch, before.settings))) return false
    const current = this.book.entries.value
    const untouched = standingChanges(current, changes)
    if (this.book.commitQuietly(unmergeEntries(current, untouched, before.entries))) return true
    if (changesSettings) this.settings.update(now)
    return false
  }

  private touchedNow(): RestorableSettings {
    const { daysOff, notebookTotals, shopName, ownerName, taxCode, address } = this.settings.current
    return { daysOff: [...daysOff], notebookTotals: { ...notebookTotals }, shopName, ownerName, taxCode, address }
  }

  private settingsFrom(data: unknown): Partial<RestorableSettings> {
    // An older backup is only the list of entries.
    if (Array.isArray(data) || typeof data !== 'object' || data === null) return {}
    return { ...this.notebookFrom(data), ...this.missingDetailsFrom((data as { shop?: unknown }).shop) }
  }

  /** Closed days and notebook totals travel with the book: closed days are added, totals fill the gaps. */
  private notebookFrom(data: object): Partial<RestorableSettings> {
    const mine = this.settings.current
    const theirs = normalizeSettings(data)
    if (theirs.daysOff.length === 0 && Object.keys(theirs.notebookTotals).length === 0) return {}
    return {
      daysOff: [...new Set([...mine.daysOff, ...theirs.daysOff])].sort(),
      notebookTotals: { ...theirs.notebookTotals, ...mine.notebookTotals },
    }
  }

  private missingDetailsFrom(shop: unknown): Partial<RestorableSettings> {
    const theirs = normalizeSettings(shop)
    const patch: Partial<RestorableSettings> = {}
    for (const key of SHOP_DETAILS) {
      if (this.settings.current[key] === '' && theirs[key] !== '') patch[key] = theirs[key]
    }
    return patch
  }
}

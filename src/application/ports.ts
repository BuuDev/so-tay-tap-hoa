import type { Entry } from '../domain/revenue/entry'
import type { Settings } from '../domain/settings/settings'

// What the application needs from the outside world. The app works against these, so where the
// book is kept (this browser today, a server later) can change without touching the rules or the screens.

/** Where the revenue book is kept. */
export interface EntryRepository {
  load(): Entry[]
  /** Throws when the book cannot be written. */
  save(entries: Entry[]): void
}

/** Where the shop's details and preferences are kept. */
export interface SettingsRepository {
  load(): Settings
  /** Throws when the settings cannot be written. */
  save(settings: Settings): void
}

export type DeliverResult = 'shared' | 'downloaded' | 'cancelled'

/** Handing files and text to the person using the device. */
export interface FileGateway {
  deliverFile(filename: string, content: string, type: string, title: string): Promise<DeliverResult>
  /** Returns false when the device refuses. */
  copyText(text: string): Promise<boolean>
}

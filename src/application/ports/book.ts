import type { Entry } from '../../domain/revenue/entry'
import type { BookChange, RemoteEntry } from '../../domain/revenue/sync'
import type { Settings, SharedSettings } from '../../domain/settings/settings'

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

// ----- Keeping the book on an account, so a phone and a laptop show the same one -----

export interface RemoteShop {
  data: unknown
  updatedAt: string
}

/**
 * The signed-in account's book, kept away from this device. Methods throw AccountLockedError when the
 * account is locked, and anything else when it cannot be reached or does not take what it is sent.
 */
export interface RemoteBook {
  /** Lines received after `since`, removed ones included; everything when `since` is null. */
  pullEntries(since: string | null): Promise<RemoteEntry[]>
  /** Sending the same change twice leaves the book as if it was sent once. */
  pushEntries(changes: BookChange[]): Promise<void>
  pullShop(): Promise<RemoteShop | null>
  /** Returns when the account received it. */
  pushShop(data: SharedSettings): Promise<string>
}

/** What this device remembers between two runs of keeping the book in step. */
export interface SyncState {
  /** The account this device's book belongs to; it stays after signing out. */
  accountId: string | null
  phone: string
  /** Changes made here that the account has not received yet, by line id. */
  pending: Record<string, BookChange>
  /** Ask the account only for lines newer than this. */
  cursor: string | null
  /** The shop's details were changed here and not sent yet. */
  shopDirty: boolean
  /** The account's shop details this device last took in. */
  shopUpdatedAt: string | null
}

export const EMPTY_SYNC_STATE: SyncState = {
  accountId: null,
  phone: '',
  pending: {},
  cursor: null,
  shopDirty: false,
  shopUpdatedAt: null,
}

export interface SyncStateRepository {
  load(): SyncState
  /** Throws when it cannot be written. */
  save(state: SyncState): void
}

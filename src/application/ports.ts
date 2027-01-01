import type { AdminRefusal, ShopList } from '../domain/account/shops'
import type { Entry } from '../domain/revenue/entry'
import type { BookChange, RemoteEntry } from '../domain/revenue/sync'
import type { Settings, SharedSettings } from '../domain/settings/settings'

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

/** 'failed': nothing left the app. */
export type DeliverResult = 'shared' | 'downloaded' | 'cancelled' | 'failed'

/** Handing files and text to the person using the device. */
export interface FileGateway {
  deliverFile(filename: string, content: string, type: string, title: string): Promise<DeliverResult>
  /** Returns false when the device refuses. */
  copyText(text: string): Promise<boolean>
}

// ----- Keeping the book on an account, so a phone and a laptop show the same one -----

export interface Account {
  id: string
  phone: string
}

/** Why signing in or signing up did not work, in terms a screen can explain. */
export type AuthProblem = 'wrong' | 'taken' | 'locked' | 'network' | 'other'

export class AuthError extends Error {
  constructor(
    readonly problem: AuthProblem,
    cause?: unknown,
  ) {
    super(`auth: ${problem}`, { cause })
  }
}

/** Who is using the app. Every method throws AuthError when it cannot do its job. */
export interface AuthGateway {
  /** The account signed in on this device, or null. Throws 'network' when that cannot be known right now. */
  current(): Promise<Account | null>
  signUp(phone: string, password: string): Promise<Account>
  signIn(phone: string, password: string): Promise<Account>
  signOut(): Promise<void>
}

export interface RemoteShop {
  data: unknown
  updatedAt: string
}

/** An administrator locked the account: it gives and takes nothing until it is unlocked. */
export class AccountLockedError extends Error {
  constructor(cause?: unknown) {
    super('account locked', { cause })
  }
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

// ----- Managing the shops' accounts (the admin page only) -----

/** Why something on the admin page did not work, in terms a screen can explain. */
export type AdminProblem = AdminRefusal | 'wrong' | 'network' | 'other'

export class AdminError extends Error {
  constructor(
    readonly problem: AdminProblem,
    cause?: unknown,
  ) {
    super(`admin: ${problem}`, { cause })
  }
}

/** What an administrator can do. Every method throws AdminError when it cannot do its job. */
export interface AdminGateway {
  /** The email signed in on this browser, administrator or not, or null. */
  current(): Promise<string | null>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  /** Throws 'not-admin' when the person signed in is not an administrator. */
  listShops(): Promise<ShopList>
  /** Returns the phone number in the form the account is kept under. */
  createShop(phone: string, password: string): Promise<string>
  resetPassword(id: string, password: string): Promise<void>
  setLocked(id: string, locked: boolean): Promise<void>
}

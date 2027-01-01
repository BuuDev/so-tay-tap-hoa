/**
 * - none: this device's book belongs to no account; nothing leaves the device.
 * - signed-out: the book belongs to an account, and somebody has to sign in again before it is sent.
 * - syncing: talking to the account right now.
 * - synced: the account has everything this device has.
 * - waiting: something is still to be sent or fetched; it is tried again by itself.
 * - locked: an administrator locked the account. Everything still to be sent stays here; each run tries
 *   again, and it stays 'locked' meanwhile, so the screens do not flicker.
 */
export type SyncStatus = 'none' | 'signed-out' | 'syncing' | 'synced' | 'waiting' | 'locked'

/**
 * Where the book is kept right now, as the screens tell it:
 * - device: this device only; it belongs to no account.
 * - signed-out, locked: it belongs to an account, but what is added now stays on this device.
 * - saved: the account has all of it.
 * - unsaved: the account keeps it, and something is still on its way or cannot get there.
 */
export type BookPlace = 'device' | 'signed-out' | 'locked' | 'saved' | 'unsaved'

/** `waiting`: how many changes the account does not have yet. */
export function bookPlaceOf(book: { hasAccount: boolean; status: SyncStatus; waiting: number }): BookPlace {
  if (!book.hasAccount) return 'device'
  if (book.status === 'signed-out' || book.status === 'locked') return book.status
  return book.waiting === 0 && book.status !== 'waiting' ? 'saved' : 'unsaved'
}

/** The account is keeping the book right now: what is added here goes there too. */
export function isKeptByAccount(place: BookPlace): boolean {
  return place === 'saved' || place === 'unsaved'
}

/** Somebody is signed in on this device, even when the account is locked. */
export function isSignedIn(place: BookPlace): boolean {
  return place === 'locked' || isKeptByAccount(place)
}

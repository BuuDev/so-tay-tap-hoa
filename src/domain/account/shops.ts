// What the admin page knows about a shop's account, and the ways managing one can go wrong.
// The admin function (supabase/functions/admin) and the app both read these, so this file imports
// nothing. Changing it means deploying the function again.

/** One shop in the admin list. There is no amount of money in here, and there must never be. */
export interface ShopSummary {
  id: string
  /** '' when the account was not made from a phone number. */
  phone: string
  /** The account's address is no longer the one made from its phone number, so that number cannot sign in to it. */
  mismatch: boolean
  /** Chosen by the shop itself: never enough to tell which shop this is. */
  shopName: string
  createdAt: string
  lastSignInAt: string | null
  locked: boolean
  /** Lines kept on the account, removed ones left out; null when that could not be counted. */
  entryCount: number | null
  /** Lines that count towards `ShopLimits.lines`: removed ones too, they still take room. Null when not counted. */
  lineCount: number | null
  /** Room the notes of all those lines take, towards `ShopLimits.noteBytes`. Null when not counted. */
  noteBytes: number | null
  /** When the account last received a line or the shop's details. */
  lastSyncedAt: string | null
}

/** The most one shop may keep. */
export interface ShopLimits {
  lines: number
  noteBytes: number
}

/** How full the database that all shops share is. */
export interface DatabaseUsage {
  bytes: number
  limitBytes: number
}

export interface ShopList {
  shops: ShopSummary[]
  limits: ShopLimits
  /** Null when it could not be read. */
  usage: DatabaseUsage | null
  /** Loading the accounts stopped partway: some shops are missing here. */
  incomplete: boolean
  /** What the shops keep could not be read: names, counts and last syncs are empty. */
  statsFailed: boolean
}

/** The reasons the admin function gives for refusing. */
export const ADMIN_REFUSALS = [
  'signed-out',
  'not-admin',
  'bad-phone',
  'bad-password',
  'guessable-password',
  'taken',
  'same-phone',
  'phone-mismatch',
  'not-found',
  'not-a-shop',
  'bad-request',
] as const

export type AdminRefusal = (typeof ADMIN_REFUSALS)[number]

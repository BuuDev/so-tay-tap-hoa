import type { AdminRefusal, ShopList } from '../../domain/account/shops'

// Managing the shops' accounts (the admin page only).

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

/**
 * How changing one's own password went.
 * - wrong-current: the current password is not right.
 * - network: no answer came; when it was lost on the way back, the password may have changed.
 */
export type PasswordChange =
  'ok' | 'wrong-current' | 'bad-password' | 'guessable-password' | 'same-password' | 'network'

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
  /** Returns the phone number in the form the account is kept under. The password stays the same. */
  changePhone(id: string, phone: string): Promise<string>
  /** Erases a shop and its book for good. `confirmation` is what `deleteConfirmation` asks to be typed. */
  deleteShop(id: string, confirmation: string): Promise<void>
  /**
   * The administrator's own password. Signs them out everywhere else. Throws only for what
   * PasswordChange cannot say.
   */
  changePassword(current: string, next: string): Promise<PasswordChange>
}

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

/** An administrator locked the account: it gives and takes nothing until it is unlocked. */
export class AccountLockedError extends Error {
  constructor(cause?: unknown) {
    super('account locked', { cause })
  }
}

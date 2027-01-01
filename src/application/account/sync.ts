import type { AuthGateway, RemoteBook, SyncStateRepository } from '../ports'
import { BookSync, type SyncBook } from './BookSync'
import { JoinAccount, type ConfirmJoin } from './JoinAccount'
import { SignIn } from './SignIn'
import { SignOut } from './SignOut'
import { SignUp } from './SignUp'
import { SyncMemory } from './SyncMemory'

export type { SyncBook, SyncStatus } from './BookSync'
export type { EnterResult, SyncQuestion } from './JoinAccount'

export interface SyncDeps {
  book: SyncBook
  auth: AuthGateway
  remote: RemoteBook
  state: SyncStateRepository
  confirm: ConfirmJoin
  /** How long to wait after a change before sending, in ms, so a burst of typing goes as one. */
  delay?: number
}

/**
 * Keeps this device's book in step with an account. The screens never wait for it: they write to the
 * device as before, and this sends the changes along and brings the other devices' changes in.
 */
export function createSync({ book, auth, remote, state, confirm, delay = 2000 }: SyncDeps) {
  const memory = new SyncMemory(state)
  const sync = new BookSync(book, auth, remote, memory, delay)
  const join = new JoinAccount(book, auth, remote, memory, sync, confirm)
  const signUp = new SignUp(auth, join)
  const signIn = new SignIn(auth, join)
  const signOut = new SignOut(auth, sync)

  return {
    account: memory.account,
    status: sync.status,
    pendingCount: memory.pendingCount,
    run: sync.run.bind(sync),
    signUp: signUp.execute.bind(signUp),
    signIn: signIn.execute.bind(signIn),
    signOut: signOut.execute.bind(signOut),
  }
}

export type Sync = ReturnType<typeof createSync>

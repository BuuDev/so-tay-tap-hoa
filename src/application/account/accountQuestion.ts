import type { Account } from '../ports'
import type { SyncQuestion } from './JoinAccount'

/** A question about the book and the account, before the screens put it into words. */
export interface AccountQuestion {
  /** 'rejoin': to join, but this device holds the book of an account erased and created again under the same number. */
  code: SyncQuestion | 'rejoin'
  phone: string
  /** '' when this device's book belongs to no account, or to one without a number. */
  previousPhone: string
  /** How many entries this device has. */
  count: number
}

export function accountQuestion(
  question: SyncQuestion,
  account: Account,
  previous: Account | null,
  count: number,
): AccountQuestion {
  const code = question === 'join' && previous ? 'rejoin' : question
  return { code, phone: account.phone, previousPhone: previous?.phone ?? '', count }
}

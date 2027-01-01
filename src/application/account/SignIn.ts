import { normalizePhone } from '../../domain/account/account'
import type { AuthGateway } from '../ports'
import type { EnterResult, JoinAccount } from './JoinAccount'

/**
 * Throws AuthError when the phone number or password is wrong, or the account cannot be reached.
 * `discardUnsent` is a person's explicit word that another account's unsent changes may go.
 */
export class SignIn {
  constructor(
    private readonly auth: AuthGateway,
    private readonly join: JoinAccount,
  ) {}

  async execute(phone: string, password: string, discardUnsent = false): Promise<EnterResult> {
    return this.join.execute(await this.auth.signIn(normalizePhone(phone), password), discardUnsent)
  }
}

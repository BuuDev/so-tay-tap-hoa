import { normalizePhone } from '../../domain/account/account'
import type { AuthGateway } from '../ports'
import type { EnterResult, JoinAccount } from './JoinAccount'

/**
 * Creates the account and joins it. Throws AuthError when the account cannot be created; once it
 * returns, the account exists whatever the answer is.
 */
export class SignUp {
  constructor(
    private readonly auth: AuthGateway,
    private readonly join: JoinAccount,
  ) {}

  async execute(phone: string, password: string): Promise<EnterResult> {
    return this.join.execute(await this.auth.signUp(normalizePhone(phone), password), false)
  }
}

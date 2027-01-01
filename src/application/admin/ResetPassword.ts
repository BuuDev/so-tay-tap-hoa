import { isPassword } from '../../domain/account/account'
import { AdminError, type AdminGateway } from '../ports'
import type { AdminVisit } from './AdminVisit'

export class ResetPassword {
  constructor(
    private readonly gateway: AdminGateway,
    private readonly visit: AdminVisit,
  ) {}

  /** Whether the password is guessable is left to the function, which looks up the shop's phone number itself. */
  async execute(id: string, password: string): Promise<void> {
    if (!isPassword(password)) throw new AdminError('bad-password')
    return this.visit.change(() => this.gateway.resetPassword(id, password))
  }
}

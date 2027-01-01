import { isGuessablePassword, isPassword } from '../../domain/account/account'
import type { AdminGateway, PasswordChange } from '../ports'
import type { AdminVisit } from './AdminVisit'

export class ChangeAdminPassword {
  constructor(
    private readonly gateway: AdminGateway,
    private readonly visit: AdminVisit,
  ) {}

  /** The administrator's own password. Throws only when the visit has ended or for an unknown reason. */
  async execute(current: string, next: string): Promise<PasswordChange> {
    if (!isPassword(next)) return 'bad-password'
    if (isGuessablePassword(next, '')) return 'guessable-password'
    if (next === current) return 'same-password'
    return this.visit.asAdmin(() => this.gateway.changePassword(current, next))
  }
}

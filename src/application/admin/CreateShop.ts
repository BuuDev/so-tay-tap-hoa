import { isGuessablePassword, isPassword, isPhone } from '../../domain/account/account'
import { AdminError, type AdminGateway } from '../ports'
import type { AdminVisit } from './AdminVisit'

export class CreateShop {
  constructor(
    private readonly gateway: AdminGateway,
    private readonly visit: AdminVisit,
  ) {}

  /** Returns the phone number in the form the account is kept under. */
  async execute(phone: string, password: string): Promise<string> {
    if (!isPhone(phone)) throw new AdminError('bad-phone')
    if (!isPassword(password)) throw new AdminError('bad-password')
    if (isGuessablePassword(password, phone)) throw new AdminError('guessable-password')
    return this.visit.change(() => this.gateway.createShop(phone, password))
  }
}

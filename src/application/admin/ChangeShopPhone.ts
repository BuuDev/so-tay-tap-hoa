import { isPhone } from '../../domain/account/account'
import { AdminError, type AdminGateway } from '../ports'
import type { AdminVisit } from './AdminVisit'

export class ChangeShopPhone {
  constructor(
    private readonly gateway: AdminGateway,
    private readonly visit: AdminVisit,
  ) {}

  /** Returns the phone number in the form the account is kept under. */
  async execute(id: string, phone: string): Promise<string> {
    if (!isPhone(phone)) throw new AdminError('bad-phone')
    return this.visit.change(() => this.gateway.changePhone(id, phone))
  }
}

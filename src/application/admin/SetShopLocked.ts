import type { AdminGateway } from '../ports'
import type { AdminVisit } from './AdminVisit'

export class SetShopLocked {
  constructor(
    private readonly gateway: AdminGateway,
    private readonly visit: AdminVisit,
  ) {}

  execute(id: string, locked: boolean): Promise<void> {
    return this.visit.change(() => this.gateway.setLocked(id, locked))
  }
}

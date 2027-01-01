import type { AdminGateway } from '../ports'
import type { AdminVisit } from './AdminVisit'

export class DeleteShop {
  constructor(
    private readonly gateway: AdminGateway,
    private readonly visit: AdminVisit,
  ) {}

  /** For good. `confirmation` is what the administrator typed; see `deleteConfirmation`. */
  execute(id: string, confirmation: string): Promise<void> {
    return this.visit.change(() => this.gateway.deleteShop(id, confirmation))
  }
}

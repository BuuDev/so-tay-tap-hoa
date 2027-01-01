import type { AuthGateway } from '../ports'
import type { BookSync } from './BookSync'

/**
 * Signs out. The book stays on this device and keeps working; what was still waiting is sent
 * when the same account signs in again.
 */
export class SignOut {
  constructor(
    private readonly auth: AuthGateway,
    private readonly sync: BookSync,
  ) {}

  async execute(): Promise<void> {
    this.sync.cancelScheduled()
    await this.auth.signOut()
    this.sync.markSignedOut()
  }
}

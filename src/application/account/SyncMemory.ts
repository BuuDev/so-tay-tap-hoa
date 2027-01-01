import { computed, shallowRef, type Ref } from 'vue'
import type { Account, SyncState, SyncStateRepository } from '../ports'

/** What this device remembers about its account between two runs, and what the account has not received yet. */
export class SyncMemory {
  private readonly stored: Ref<SyncState>
  /** The account this device's book belongs to, signed in or not. */
  readonly account: Readonly<Ref<Account | null>>
  /** How many changes made here the account has not received yet. */
  readonly pendingCount: Readonly<Ref<number>>

  constructor(private readonly repository: SyncStateRepository) {
    this.stored = shallowRef(repository.load())
    this.account = computed(() => (this.state.accountId ? { id: this.state.accountId, phone: this.state.phone } : null))
    this.pendingCount = computed(() => Object.keys(this.state.pending).length + (this.state.shopDirty ? 1 : 0))
  }

  get state(): SyncState {
    return this.stored.value
  }

  /** Changes part of what is remembered. When it cannot be stored, it still holds until the app is closed. */
  remember(patch: Partial<SyncState>): void {
    const next = { ...this.state, ...patch }
    this.stored.value = next
    try {
      this.repository.save(next)
    } catch (error) {
      console.error('Không ghi nhớ được việc còn phải lưu trữ', error)
    }
  }
}

import { ref, type Ref } from 'vue'
import type { SyncStatus } from '../../domain/account/bookPlace'
import { applyRemote, diffBook, latestUpdate, type Entry } from '../../domain/revenue'
import { normalizeSettings, sharedSettings, type Settings, type SharedSettings } from '../../domain/settings/settings'
import { AccountLockedError, AuthError, type AuthGateway, type RemoteBook, type SyncState } from '../ports'
import type { SyncMemory } from './SyncMemory'

export type { SyncStatus }

/** The part of the store that keeping the book in step needs. */
export interface SyncBook {
  entries: Ref<Entry[]>
  settings: Settings
  onBookChanged(listener: (before: Entry[], after: Entry[]) => void): void
  onShopChanged(listener: () => void): void
  receiveEntries(next: Entry[]): boolean
  receiveShop(shop: SharedSettings): boolean
}

/**
 * Sends the changes made on this device to its account and brings the other devices' changes in.
 * A person may change the book, sign out or switch accounts while it waits for the network, so after
 * every wait it looks again before writing anything.
 */
export class BookSync {
  readonly status: Ref<SyncStatus>
  private shopEdits = 0
  private timer: ReturnType<typeof setTimeout> | undefined
  private running: Promise<void> | null = null
  private again = false

  /** `delay`: how long to wait after a change before sending, in ms, so a burst of typing goes as one. */
  constructor(
    private readonly book: SyncBook,
    private readonly auth: AuthGateway,
    private readonly remote: RemoteBook,
    private readonly memory: SyncMemory,
    private readonly delay: number,
  ) {
    this.status = ref(memory.state.accountId ? 'signed-out' : 'none')
    book.onBookChanged((before, after) => this.noteBookChange(before, after))
    book.onShopChanged(() => this.noteShopChange())
  }

  /** Sends what is waiting and fetches what is new. Safe to call at any time, as often as wanted. */
  run(): Promise<void> {
    if (!this.memory.state.accountId) return Promise.resolve()
    if (this.running) {
      this.again = true
      return this.running
    }
    this.running = this.runUntilDone().finally(() => (this.running = null))
    return this.running
  }

  /** From now on this device's book belongs to the account in `state`. */
  switchTo(state: SyncState): void {
    this.cancelScheduled()
    this.shopEdits += 1
    this.memory.remember(state)
  }

  /** Drops the run planned after the last change; the change itself stays waiting. */
  cancelScheduled(): void {
    clearTimeout(this.timer)
  }

  markSignedOut(): void {
    if (this.memory.state.accountId) this.status.value = 'signed-out'
  }

  private schedule(): void {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.run(), this.delay)
  }

  private noteBookChange(before: Entry[], after: Entry[]): void {
    if (!this.memory.state.accountId) return
    const changes = diffBook(before, after)
    if (changes.length === 0) return
    const pending = { ...this.memory.state.pending }
    for (const change of changes) pending[change.id] = change
    this.memory.remember({ pending })
    this.schedule()
  }

  private noteShopChange(): void {
    if (!this.memory.state.accountId) return
    this.shopEdits += 1
    this.memory.remember({ shopDirty: true })
    this.schedule()
  }

  private async runUntilDone(): Promise<void> {
    do {
      this.again = false
      await this.runOnce()
    } while (this.again && this.status.value !== 'signed-out')
  }

  private async runOnce(): Promise<void> {
    const { accountId } = this.memory.state
    if (!accountId) return
    const isCurrent = () => this.memory.state.accountId === accountId
    try {
      const who = await this.auth.current()
      if (!isCurrent()) return
      if (!who || who.id !== accountId) {
        this.status.value = 'signed-out'
        return
      }
      // An administrator may have moved the account to another phone number, or it may have none any more.
      if (who.phone !== this.memory.state.phone) this.memory.remember({ phone: who.phone })
      if (this.status.value !== 'locked') this.status.value = 'syncing'

      for (const step of [this.sendEntries, this.fetchEntries, this.exchangeShop]) {
        await step.call(this, isCurrent)
        if (!isCurrent()) return
      }

      const waiting = this.memory.pendingCount.value > 0
      this.status.value = waiting ? 'waiting' : 'synced'
      if (waiting) this.again = true
    } catch (error) {
      console.error('Chưa lưu trữ được sổ trên tài khoản', error)
      const locked = error instanceof AccountLockedError || (error instanceof AuthError && error.problem === 'locked')
      if (isCurrent()) this.status.value = locked ? 'locked' : 'waiting'
    }
  }

  private async sendEntries(isCurrent: () => boolean): Promise<void> {
    const sent = Object.values(this.memory.state.pending)
    if (sent.length === 0) return
    await this.remote.pushEntries(sent)
    if (!isCurrent()) return
    // A line changed again while it was being sent stays waiting.
    const pending = { ...this.memory.state.pending }
    for (const change of sent) if (pending[change.id] === change) delete pending[change.id]
    this.memory.remember({ pending })
  }

  private async fetchEntries(isCurrent: () => boolean): Promise<void> {
    const rows = await this.remote.pullEntries(this.memory.state.cursor)
    if (!isCurrent() || rows.length === 0) return
    const mine = this.book.entries.value
    const next = applyRemote(mine, rows, new Set(Object.keys(this.memory.state.pending)))
    if (diffBook(mine, next).length > 0 && !this.book.receiveEntries(next)) {
      throw new Error('the book received could not be written to this device')
    }
    // Only after the lines are safely on this device.
    this.memory.remember({ cursor: latestUpdate(rows, this.memory.state.cursor) })
  }

  private async exchangeShop(isCurrent: () => boolean): Promise<void> {
    if (this.memory.state.shopDirty) {
      const edits = this.shopEdits
      const updatedAt = await this.remote.pushShop(sharedSettings(this.book.settings))
      if (isCurrent()) this.memory.remember({ shopDirty: this.shopEdits !== edits, shopUpdatedAt: updatedAt })
      return
    }
    const shop = await this.remote.pullShop()
    if (!isCurrent() || !shop) return
    if (shop.updatedAt === this.memory.state.shopUpdatedAt || this.memory.state.shopDirty) return
    if (!this.book.receiveShop(sharedSettings(normalizeSettings(shop.data)))) {
      throw new Error('the shop details received could not be written to this device')
    }
    this.memory.remember({ shopUpdatedAt: shop.updatedAt })
  }
}

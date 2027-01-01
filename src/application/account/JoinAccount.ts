import { isPhone, normalizePhone } from '../../domain/account/account'
import {
  applyRemote,
  joinBooks,
  latestUpdate,
  type BookChange,
  type Entry,
  type RemoteEntry,
} from '../../domain/revenue'
import {
  joinSharedSettings,
  normalizeSettings,
  sharedSettings,
  type SharedSettings,
} from '../../domain/settings/settings'
import type { Account, AuthGateway, RemoteBook, RemoteShop } from '../ports'
import type { BookSync, SyncBook } from './BookSync'
import type { SyncMemory } from './SyncMemory'

/**
 * A question only a person can answer before an account is joined.
 * - join: this device already has a book of its own, or the book of an erased account that had the same
 *   phone number; add it to the account?
 * - switch: this device holds the book of another phone number; replace it with this account's?
 */
export type SyncQuestion = 'join' | 'switch'

/** `previous` is the account whose book this device holds now, when there is one. */
export type ConfirmJoin = (question: SyncQuestion, account: Account, previous: Account | null) => Promise<boolean>

/**
 * - ok: this device now shows the account's book.
 * - declined: the person said no to joining or switching.
 * - unsent: this device holds the book of another phone number with changes that account has not received.
 * - unreachable: the account's book could not be fetched.
 * - unsaved: this device could not store the account's book.
 */
export type EnterResult = 'ok' | 'declined' | 'unsent' | 'unreachable' | 'unsaved'

interface RemoteCopy {
  rows: RemoteEntry[]
  shop: RemoteShop | null
}

/** A book as this device will show it, with the lines the account still has to receive. */
interface NewBook {
  entries: Entry[]
  details: SharedSettings
  pending: Record<string, BookChange>
}

/** Accounts without a phone number never count as the same: nothing says they belong to one shop. */
const isSamePhone = (a: Account, b: Account): boolean =>
  isPhone(a.phone) && normalizePhone(a.phone) === normalizePhone(b.phone)

/** Sets this device up for an account somebody has just signed in to. */
export class JoinAccount {
  constructor(
    private readonly book: SyncBook,
    private readonly auth: AuthGateway,
    private readonly remote: RemoteBook,
    private readonly memory: SyncMemory,
    private readonly sync: BookSync,
    private readonly confirm: ConfirmJoin,
  ) {}

  /**
   * `who` has just proved who they are. Whenever the answer is not 'ok', the book on this device is
   * exactly as it was and nobody is signed in.
   */
  async execute(who: Account, discardUnsent: boolean): Promise<EnterResult> {
    if (this.memory.state.accountId === who.id) {
      await this.sync.run()
      return 'ok'
    }

    const previous = this.memory.account.value
    // Another id under the same number is the same shop, erased and created again: its book is added, not replaced.
    const joins = previous === null || isSamePhone(previous, who)
    // Another account's changes are still waiting here; replacing the book would lose them for good.
    if (!joins && this.memory.pendingCount.value > 0 && !discardUnsent) return this.leave('unsent')
    const question = this.questionFor(joins, discardUnsent)
    if (question && !(await this.confirm(question, who, previous))) return this.leave('declined')

    const copy = await this.fetchCopy()
    if (!copy) return this.leave('unreachable')
    const next = joins ? this.joinWith(copy) : this.replaceWith(copy)
    if (!this.store(next)) return this.leave('unsaved')

    this.sync.switchTo({
      accountId: who.id,
      phone: who.phone,
      pending: next.pending,
      cursor: latestUpdate(copy.rows, null),
      // A device that joins sends the joined details; one that switches only fills an empty account.
      shopDirty: joins || copy.shop === null,
      shopUpdatedAt: copy.shop?.updatedAt ?? null,
    })
    await this.sync.run()
    return 'ok'
  }

  private async leave(result: EnterResult): Promise<EnterResult> {
    await this.auth.signOut().catch((error: unknown) => console.error(error))
    return result
  }

  private questionFor(joins: boolean, discardUnsent: boolean): SyncQuestion | null {
    if (this.book.entries.value.length === 0) return null
    if (joins) return 'join'
    return discardUnsent ? null : 'switch'
  }

  private async fetchCopy(): Promise<RemoteCopy | null> {
    try {
      const rows = await this.remote.pullEntries(null)
      return { rows, shop: await this.remote.pullShop() }
    } catch (error) {
      console.error(error)
      return null
    }
  }

  private replaceWith({ rows, shop }: RemoteCopy): NewBook {
    return {
      entries: applyRemote([], rows, new Set()),
      details: sharedSettings(normalizeSettings(shop?.data ?? null)),
      pending: {},
    }
  }

  private joinWith({ rows, shop }: RemoteCopy): NewBook {
    const joined = joinBooks(this.book.entries.value, rows)
    const pending: Record<string, BookChange> = {}
    for (const entry of joined.toSend) pending[entry.id] = { id: entry.id, entry }
    return { entries: joined.entries, details: joinSharedSettings(this.book.settings, shop?.data ?? null), pending }
  }

  private store({ entries, details }: NewBook): boolean {
    const before = { entries: this.book.entries.value, shop: sharedSettings(this.book.settings) }
    if (this.book.receiveEntries(entries) && this.book.receiveShop(details)) return true
    // The device is full. Put back whatever did get written, so the two halves still belong together.
    this.book.receiveEntries(before.entries)
    this.book.receiveShop(before.shop)
    return false
  }
}

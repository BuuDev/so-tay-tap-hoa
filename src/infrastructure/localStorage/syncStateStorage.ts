import { EMPTY_SYNC_STATE, type SyncState, type SyncStateRepository } from '../../application/ports'
import { isPhone } from '../../domain/account/account'
import { isEntry } from '../../domain/revenue/entry'
import type { BookChange } from '../../domain/revenue/sync'

const SYNC_KEY = 'so-doanh-thu:sync:v1'

const isChange = (value: unknown): value is BookChange => {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.id === 'string' && (v.entry === null || (isEntry(v.entry) && v.entry.id === v.id))
}

/** What this device still has to send to the account, kept in this browser. */
export class LocalSyncStateRepository implements SyncStateRepository {
  load(): SyncState {
    const raw = localStorage.getItem(SYNC_KEY)
    if (raw === null) return { ...EMPTY_SYNC_STATE, pending: {} }
    try {
      const v = JSON.parse(raw) as Record<string, unknown>
      if (typeof v !== 'object' || v === null || typeof v.accountId !== 'string' || v.accountId === '') {
        return { ...EMPTY_SYNC_STATE, pending: {} }
      }
      const pending: Record<string, BookChange> = {}
      if (typeof v.pending === 'object' && v.pending !== null) {
        for (const change of Object.values(v.pending)) if (isChange(change)) pending[change.id] = change
      }
      return {
        accountId: v.accountId,
        // What is no phone number counts as none, so the screens never offer to sign in with it.
        phone: typeof v.phone === 'string' && isPhone(v.phone) ? v.phone : '',
        pending,
        cursor: typeof v.cursor === 'string' ? v.cursor : null,
        shopDirty: v.shopDirty === true,
        shopUpdatedAt: typeof v.shopUpdatedAt === 'string' ? v.shopUpdatedAt : null,
      }
    } catch (error) {
      console.error('Không đọc được phần ghi nhớ việc lưu trữ', error)
      return { ...EMPTY_SYNC_STATE, pending: {} }
    }
  }

  /** Throws when the browser refuses the write. */
  save(state: SyncState): void {
    localStorage.setItem(SYNC_KEY, JSON.stringify(state))
  }
}

const repository = new LocalSyncStateRepository()

export const loadSyncState = (): SyncState => repository.load()
export const saveSyncState = (state: SyncState): void => repository.save(state)

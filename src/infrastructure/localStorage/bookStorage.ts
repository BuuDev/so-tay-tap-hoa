import {
  EMPTY_SYNC_STATE,
  type EntryRepository,
  type SettingsRepository,
  type SyncState,
  type SyncStateRepository,
} from '../../application/ports'
import { isEntry, type Entry } from '../../domain/revenue/entry'
import type { BookChange } from '../../domain/revenue/sync'
import { normalizeSettings, type Settings } from '../../domain/settings/settings'

const ENTRIES_KEY = 'so-doanh-thu:entries:v1'
const SETTINGS_KEY = 'so-doanh-thu:settings:v1'

export function loadEntries(): Entry[] {
  const raw = localStorage.getItem(ENTRIES_KEY)
  if (raw === null) return []
  try {
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? data.filter(isEntry) : []
  } catch (error) {
    console.error('Không đọc được dữ liệu đã lưu', error)
    return []
  }
}

/** Throws when the browser refuses the write (storage full, private mode). */
export function saveEntries(entries: Entry[]): void {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
}

export function loadSettings(): Settings {
  const raw = localStorage.getItem(SETTINGS_KEY)
  if (raw === null) return normalizeSettings(null)
  try {
    return normalizeSettings(JSON.parse(raw))
  } catch (error) {
    console.error('Không đọc được phần cài đặt đã lưu', error)
    return normalizeSettings(null)
  }
}

/** Throws when the browser refuses the write. */
export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

/** The book kept in this browser: nothing leaves the device. */
export const localEntries: EntryRepository = { load: loadEntries, save: saveEntries }
export const localSettings: SettingsRepository = { load: loadSettings, save: saveSettings }

// ----- What this device still has to send to the account -----

const SYNC_KEY = 'so-doanh-thu:sync:v1'

const isChange = (value: unknown): value is BookChange => {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.id === 'string' && (v.entry === null || (isEntry(v.entry) && v.entry.id === v.id))
}

export function loadSyncState(): SyncState {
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
      phone: typeof v.phone === 'string' ? v.phone : '',
      pending,
      cursor: typeof v.cursor === 'string' ? v.cursor : null,
      shopDirty: v.shopDirty === true,
      shopUpdatedAt: typeof v.shopUpdatedAt === 'string' ? v.shopUpdatedAt : null,
    }
  } catch (error) {
    console.error('Không đọc được phần ghi nhớ việc gửi sổ', error)
    return { ...EMPTY_SYNC_STATE, pending: {} }
  }
}

/** Throws when the browser refuses the write. */
export function saveSyncState(state: SyncState): void {
  localStorage.setItem(SYNC_KEY, JSON.stringify(state))
}

export const localSyncState: SyncStateRepository = { load: loadSyncState, save: saveSyncState }

import type { EntryRepository, SettingsRepository } from '../../application/ports'
import { isEntry, type Entry } from '../../domain/revenue/entry'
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

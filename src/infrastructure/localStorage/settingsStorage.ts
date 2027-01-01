import type { SettingsRepository } from '../../application/ports'
import { normalizeSettings, type Settings } from '../../domain/settings/settings'

const SETTINGS_KEY = 'so-doanh-thu:settings:v1'

/** The shop's details and preferences kept in this browser. */
export class LocalSettingsRepository implements SettingsRepository {
  load(): Settings {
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
  save(settings: Settings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }
}

const repository = new LocalSettingsRepository()

export const loadSettings = (): Settings => repository.load()
export const saveSettings = (settings: Settings): void => repository.save(settings)

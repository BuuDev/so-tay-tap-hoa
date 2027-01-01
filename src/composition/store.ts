import { createStore } from '../application/store'
import { localEntries, localSettings } from '../infrastructure/localStorage/bookStorage'

export type { EntryDraft, Question, Toast, ViewName } from '../application/store'

// The one place that decides where the book is kept. To keep it on a server instead, give
// createStore other repositories here; nothing else in the app changes.
export const {
  entries,
  settings,
  view,
  toast,
  today,
  viewMonth,
  viewYear,
  refreshToday,
  notify,
  dismissToast,
  commitEntries,
  commitQuietly,
  markDayOff,
  updateSettings,
  backupJson,
  restoreBackup,
  question,
  ask,
  monthMode,
  todayDraft,
  onBookChanged,
  onShopChanged,
  receiveEntries,
  receiveShop,
} = createStore({ entries: localEntries, settings: localSettings })

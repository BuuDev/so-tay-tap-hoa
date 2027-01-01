import { ref } from 'vue'
import type { Printer } from '../application/ports'
import { createStore } from '../application/store'
import { BrowserClock } from '../infrastructure/browser/clock'
import { BrowserStorageKeeper } from '../infrastructure/browser/persist'
import { BrowserPrinter } from '../infrastructure/browser/printer'
import { BrowserRandom } from '../infrastructure/browser/random'
import { keepUpToDate } from '../infrastructure/browser/updates'
import { LocalEntryRepository } from '../infrastructure/localStorage/entryStorage'
import { LocalSettingsRepository } from '../infrastructure/localStorage/settingsStorage'

// The shop's app. Importing this opens the book kept on this device, so the admin page must not.

export { BackupNotSavedError } from '../application/backup/RestoreBackup'
export type { AccountQuestion } from '../application/account/accountQuestion'
export type { AppMessage, EntryDraft, MainView, Question, Toast, UndoKind, ViewName } from '../application/store'

// The one place that decides where the book is kept. To keep it on a server instead, give
// createStore other repositories here; nothing else in the app changes.
export const {
  entries,
  settings,
  view,
  openSignIn,
  leaveSignIn,
  toast,
  today,
  viewMonth,
  viewYear,
  refreshToday,
  notify,
  dismissToast,
  commitEntries,
  commitQuietly,
  recordEntry,
  removeEntry,
  writeNotebookCell,
  saveNotebookTotal,
  recordMonthTotal,
  removeMonthTotal,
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
} = createStore({
  entries: new LocalEntryRepository(),
  settings: new LocalSettingsRepository(),
  clock: new BrowserClock(),
  random: new BrowserRandom(),
})

// How files and text reach the person on this device: the browser's share sheet, download and clipboard.
export { copyText, deliverFile } from '../infrastructure/browser/files'

const printer: Printer = new BrowserPrinter()

export const printPage = (): void => printer.print()

// Whether the app runs from its own icon or in a browser tab.
export { isInstalled, isUninstalledOnIphone } from '../infrastructure/browser/install'

/** A newer build is ready; it shows after `reloadPage`, which is left to the person so no typing is lost. */
export const newVersionReady = ref(false)
export { reloadPage } from '../infrastructure/browser/updates'

export function startUpdates(): void {
  keepUpToDate(`${import.meta.env.BASE_URL}sw.js`, () => (newVersionReady.value = true))
}

export function askToKeepBook(): void {
  new BrowserStorageKeeper().askToKeep()
}

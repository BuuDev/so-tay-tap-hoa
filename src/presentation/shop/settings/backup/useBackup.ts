import { computed, type ComputedRef } from 'vue'
import {
  ask,
  BackupNotSavedError,
  backupJson,
  deliverFile,
  entries,
  notify,
  restoreBackup,
  settings,
  today,
  updateSettings,
} from '../../../../composition/shop'
import { isKeptByAccount } from '../../../../domain/account/bookPlace'
import { BackupFileError, displayDate, parseBackup } from '../../../../domain/revenue'
import { bookPlace, hasNoPhone, stuckChanges } from '../../shared/bookPlace'
import { BACKUP_NOT_SAVED } from '../../shared/messages.texts'
import { BACKUP_TEXTS, FILE_PROBLEMS, restoreQuestion, whyBackUp } from './backup.texts'

function whyNotRestored(error: unknown): string {
  if (error instanceof BackupNotSavedError) return BACKUP_NOT_SAVED
  if (error instanceof BackupFileError) return FILE_PROBLEMS[error.problem]
  // Not even JSON.
  if (error instanceof SyntaxError) return FILE_PROBLEMS['not-a-backup']
  return BACKUP_TEXTS.unreadable
}

export interface BackupModel {
  count: ComputedRef<number>
  lastBackup: ComputedRef<string | null>
  reason: ComputedRef<string>
  saveToFile: () => Promise<void>
  restoreFrom: (file: File) => Promise<void>
}

/** Backing the book up to a file and adding a file back to it. */
export function useBackup(): BackupModel {
  const count = computed(() => entries.value.length)
  const lastBackup = computed(() => (settings.lastBackup ? displayDate(settings.lastBackup) : null))
  const reason = computed(() => whyBackUp(bookPlace.value, stuckChanges.value, hasNoPhone.value))

  async function saveToFile() {
    const name = `so-doanh-thu-${today.value}.json`
    const result = await deliverFile(name, backupJson(), 'application/json', BACKUP_TEXTS.fileTitle)
    if (result === 'cancelled') return
    if (result === 'failed') notify('error', BACKUP_TEXTS.saveFailed)
    else updateSettings({ lastBackup: today.value }, BACKUP_TEXTS[result])
  }

  async function restoreFrom(file: File) {
    try {
      const json = await file.text()
      // Read before asking: a file that is no backup is turned away without a question.
      const found = parseBackup(json).length
      if (found === 0) return notify('error', BACKUP_TEXTS.emptyFile)
      // What is added to the book here also goes to the account that keeps it.
      if (await ask(restoreQuestion(found, isKeptByAccount(bookPlace.value)))) restoreBackup(json)
    } catch (error) {
      console.error(error)
      notify('error', BACKUP_TEXTS.restoreFailed(whyNotRestored(error)))
    }
  }

  return { count, lastBackup, reason, saveToFile, restoreFrom }
}

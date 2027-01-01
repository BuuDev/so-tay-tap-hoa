import { computed, type ComputedRef } from 'vue'
import {
  entries,
  isUninstalledOnIphone,
  notify,
  settings,
  today,
  updateSettings,
  view,
  viewYear,
} from '../../../composition/shop'
import { sync } from '../../../composition/sync'
import { declarationDue, isBackupDue, type DeclarationDue } from '../../../domain/reminder/due'
import { bookPlace } from '../shared/bookPlace'
import { leaveScreen } from '../shared/unfinished'
import { NOTICES } from './today.texts'

export interface TodayNoticesModel {
  taxDue: ComputedRef<DeclarationDue | null>
  backupDue: ComputedRef<'never' | 'long-ago' | null>
  /** The app was built with an account service, so there is something to sign in to. */
  hasAccounts: boolean
  suggestInstall: ComputedRef<boolean>
  hideInstallHint: () => void
  openTax: () => Promise<void>
}

/** What the Today screen reminds of besides writing down the day's money. */
export function useTodayNotices(): TodayNoticesModel {
  const hasAccounts = sync !== null

  const taxDue = computed(() => declarationDue(today.value, settings.taxSteps))

  const backupDue = computed<'never' | 'long-ago' | null>(() => {
    // Signed in or out, most of the book is on the account, so "only on this device" would be untrue.
    if (bookPlace.value !== 'device') return null
    if (!isBackupDue(entries.value.length, settings.lastBackup, today.value)) return null
    return settings.lastBackup === '' ? 'never' : 'long-ago'
  })

  const suggestInstall = computed(() => isUninstalledOnIphone() && !settings.installHintHidden)

  function hideInstallHint() {
    if (updateSettings({ installHintHidden: true })) notify('ok', NOTICES.installLater)
  }

  const openTax = () =>
    leaveScreen(() => {
      if (taxDue.value) viewYear.value = taxDue.value.year
      view.value = 'tax'
    })

  return { taxDue, backupDue, hasAccounts, suggestInstall, hideInstallHint, openTax }
}

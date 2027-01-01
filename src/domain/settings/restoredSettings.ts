import type { Settings } from './settings'

/** The shop's details a backup file can fill in. */
export const SHOP_DETAILS = ['shopName', 'ownerName', 'taxCode', 'address'] as const

/** The settings a backup can touch; the rest (type size, tax rates…) never comes from one. */
export type RestorableSettings = Pick<Settings, 'daysOff' | 'notebookTotals' | (typeof SHOP_DETAILS)[number]>

/**
 * What to change in the settings to take a restore back: `restored` is what it put in, `before` what was there.
 * Like `standingChanges` for entries, only what is still as the restore left it goes back; a detail, a month's
 * total or a closed day changed or taken away since then stays as it is now.
 */
export function settingsWithoutRestored(
  current: RestorableSettings,
  restored: Partial<RestorableSettings>,
  before: RestorableSettings,
): Partial<RestorableSettings> {
  const { daysOff = [], notebookTotals = {} } = restored
  const isStandingTotal = (month: string, total: number) =>
    !(month in before.notebookTotals) && notebookTotals[month] === total
  const undone: Partial<RestorableSettings> = {
    daysOff: current.daysOff.filter((day) => before.daysOff.includes(day) || !daysOff.includes(day)),
    notebookTotals: Object.fromEntries(
      Object.entries(current.notebookTotals).filter(([month, total]) => !isStandingTotal(month, total)),
    ),
  }
  for (const key of SHOP_DETAILS) if (key in restored && current[key] === restored[key]) undone[key] = before[key]
  return undone
}

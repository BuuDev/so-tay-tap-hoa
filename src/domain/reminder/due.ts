import { yearOf } from '../shared/dates'
import { isYearReported, type TickedSteps } from '../tax/report'
import { daysBetween, declarationDeadline, reportingYear } from '../tax/rules'

// ----- What the Today screen reminds of, and when -----

/** A book kept on one device only should be copied elsewhere this often. */
const BACKUP_EVERY_DAYS = 30

/** `lastBackup` is '' when there never was one. */
export function isBackupDue(entryCount: number, lastBackup: string, today: string): boolean {
  if (entryCount === 0) return false
  return lastBackup === '' || daysBetween(lastBackup, today) >= BACKUP_EVERY_DAYS
}

export interface DeclarationDue {
  year: number
  /** Days left; negative once the deadline has passed. */
  days: number
}

/** In January the revenue of the year just ended is due; null in other months, or once it is ticked off as done. */
export function declarationDue(today: string, taxSteps: TickedSteps): DeclarationDue | null {
  const year = reportingYear(today)
  if (year === yearOf(today) || isYearReported(taxSteps, year)) return null
  return { year, days: daysBetween(today, declarationDeadline(year)) }
}

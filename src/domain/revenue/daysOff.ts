import { calendarOf, type CalendarDay } from './calendar'
import type { Entry } from './entry'

// ----- Days the shop was closed: nothing sold, and not a day someone forgot to write down -----

/** Marks or unmarks a day as closed. Returns a new sorted list without repeats. */
export function setDayOff(daysOff: string[], date: string, off: boolean): string[] {
  const days = new Set(daysOff)
  if (off) days.add(date)
  else days.delete(date)
  return [...days].sort()
}

/** A day marked closed counts as closed only while nothing is written for it: money always wins over the mark. */
export function isClosedDay(day: Pick<CalendarDay, 'date' | 'count'>, daysOff: string[]): boolean {
  return day.count === 0 && daysOff.includes(day.date)
}

/** What someone types in a notebook cell to say the shop was closed that day. */
export function meansDayOff(text: string): boolean {
  return ['n', 'nghi', 'nghỉ'].includes(text.trim().toLowerCase())
}

export interface MonthProgress {
  /** Days of the month up to `today`. */
  passed: number
  written: number
  off: number
  /** Days that are neither written nor marked closed. */
  missing: string[]
}

/** How complete a month is: each passed day is written, closed, or still missing. */
export function monthProgress(entries: Entry[], daysOff: string[], yearMonth: string, today: string): MonthProgress {
  const progress: MonthProgress = { passed: 0, written: 0, off: 0, missing: [] }
  for (const day of calendarOf(entries, yearMonth)) {
    if (day.date > today) break
    progress.passed += 1
    if (day.count > 0) progress.written += 1
    else if (isClosedDay(day, daysOff)) progress.off += 1
    else progress.missing.push(day.date)
  }
  return progress
}

/** The day of `now` as YYYY-MM-DD on the device's own calendar (not UTC). */
export function todayLocal(now: Date): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/** Last calendar day of a month ("YYYY-MM") as YYYY-MM-DD. */
export function monthEnd(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number) as [number, number]
  return `${yearMonth}-${String(daysInMonth(year, month)).padStart(2, '0')}`
}

export const yearOf = (date: string): number => Number(date.slice(0, 4))

/** 1..12 */
export const monthOf = (date: string): number => Number(date.slice(5, 7))

/** The year and month as they are stored: (2026, 3) -> "2026-03" */
export const yearMonthOf = (year: number, month: number): string => `${year}-${String(month).padStart(2, '0')}`

/** Monday = 0 ... Sunday = 6, for laying a month out on a Monday-first calendar. */
export function weekdayIndex(date: string): number {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return (new Date(y, m - 1, d).getDay() + 6) % 7
}

/** 2026-03-05 -> 05/03/2026 */
export function displayDate(date: string): string {
  const [y, m, d] = date.split('-')
  return `${d}/${m}/${y}`
}

/** A moment in time, on the device's own clock: "2027-03-05T13:30:00Z" -> "05/03/2027 20:30" in Vietnam. */
export function displayDateTime(at: string): string {
  const moment = new Date(at)
  const two = (value: number) => String(value).padStart(2, '0')
  return `${displayDate(todayLocal(moment))} ${two(moment.getHours())}:${two(moment.getMinutes())}`
}

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']

/** 2026-03-05 -> "Thứ năm, ngày 5", for a list that already stands under its month */
export function dayOfMonth(date: string): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return `${WEEKDAYS[new Date(y, m - 1, d).getDay()]}, ngày ${d}`
}

/** 2026-03-05 -> "Thứ năm, ngày 5 tháng 3" */
export function longDate(date: string): string {
  return `${dayOfMonth(date)} tháng ${Number(date.slice(5, 7))}`
}

/** Moves a YYYY-MM-DD date by whole days on the local calendar. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return todayLocal(new Date(y, m - 1, d + days))
}

/** Moves a YYYY-MM month by whole months. */
export function addMonths(yearMonth: string, months: number): string {
  const [y, m] = yearMonth.split('-').map(Number) as [number, number]
  return todayLocal(new Date(y, m - 1 + months, 1)).slice(0, 7)
}

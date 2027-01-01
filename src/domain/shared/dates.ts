/** Today as YYYY-MM-DD on the device's own calendar (not UTC). */
export function todayLocal(now: Date = new Date()): string {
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

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']

/** 2026-03-05 -> "Thứ năm, ngày 5 tháng 3" */
export function longDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return `${WEEKDAYS[new Date(y, m - 1, d).getDay()]}, ngày ${d} tháng ${m}`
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

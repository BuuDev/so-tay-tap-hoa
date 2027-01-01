export type PaymentMethod = 'cash' | 'transfer'

export interface Entry {
  id: string
  /** Local calendar day, YYYY-MM-DD. */
  date: string
  /** Whole VND, always > 0. */
  amount: number
  method: PaymentMethod
  note: string
  /**
   * 'month' marks a whole-month total typed in afterwards (dated the last day of that month),
   * for months that were never written down day by day.
   */
  scope?: 'month'
}

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: 'Tiền mặt',
  transfer: 'Chuyển khoản',
}

/** Puts a changed entry in the place of the one with the same id. */
export function replaceEntry(entries: Entry[], entry: Entry): Entry[] {
  return entries.map((e) => (e.id === entry.id ? entry : e))
}

export function withoutEntry(entries: Entry[], id: string): Entry[] {
  return entries.filter((e) => e.id !== id)
}

/** What was written on one day. Whole-month totals are left out. */
export function entriesOn(entries: Entry[], date: string): Entry[] {
  return entries.filter((e) => e.date === date && e.scope !== 'month')
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    v.id !== '' &&
    typeof v.date === 'string' &&
    DATE_PATTERN.test(v.date) &&
    !Number.isNaN(Date.parse(v.date)) &&
    typeof v.amount === 'number' &&
    Number.isSafeInteger(v.amount) &&
    v.amount > 0 &&
    (v.method === 'cash' || v.method === 'transfer') &&
    typeof v.note === 'string' &&
    (v.scope === undefined || v.scope === 'month')
  )
}

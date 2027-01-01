import { formatNumber } from '../shared/money'
import type { Entry, PaymentMethod } from './entry'

// ----- Copying a paper notebook in: one figure per day and payment method, typed as a sum -----

/** 1 = figures typed in đồng, 1000 = typed in thousands of đồng ("1250" means 1.250.000 đ). */
export type TypingUnit = 1 | 1000

const SUM_NOTE = 'Cộng: '
const dayId = (date: string, method: PaymentMethod) => `ngay-${date}-${method}`

/**
 * Reads what was typed in a notebook cell: one figure, or several joined by "+".
 * Returns each figure in đồng; [] for an empty cell; null when the text is not a sum of amounts.
 * In đồng, dots and spaces group digits. In thousands, a comma is the decimal mark ("12,5" = 12.500 đ).
 */
export function parseSum(text: string, unit: TypingUnit): number[] | null {
  const cleaned = text.replace(/[\s.]/g, '')
  if (cleaned === '') return []
  const parts: number[] = []
  for (const piece of cleaned.split('+')) {
    if (piece === '') continue
    if (!(unit === 1000 ? /^\d+(,\d{1,3})?$/ : /^\d+$/).test(piece)) return null
    const amount = Math.round(Number(piece.replace(',', '.')) * unit)
    if (!Number.isSafeInteger(amount)) return null
    if (amount > 0) parts.push(amount)
  }
  return parts
}

/** The figures of a cell as text to type on from, in the chosen unit: [500000, 1250500] -> "500+1250,5". */
export function formatParts(parts: number[], unit: TypingUnit): string {
  return parts.map((part) => String(part / unit).replace('.', ',')).join('+')
}

export interface DayCell {
  amount: number
  /** The figures that add up to `amount`, as they were typed. */
  parts: number[]
}

/** What is written for one day and payment method. Whole-month totals are left out. */
export function dayCell(entries: Entry[], date: string, method: PaymentMethod): DayCell {
  const own = entries.filter((e) => e.date === date && e.method === method && e.scope !== 'month')
  const amount = own.reduce((sum, e) => sum + e.amount, 0)
  if (amount === 0) return { amount: 0, parts: [] }
  const only = own.length === 1 ? own[0] : undefined
  if (only?.note.startsWith(SUM_NOTE)) {
    const parts = parseSum(only.note.slice(SUM_NOTE.length), 1)
    if (parts && parts.reduce((sum, part) => sum + part, 0) === amount) return { amount, parts }
  }
  return { amount, parts: own.map((e) => e.amount) }
}

/**
 * Writes one day and payment method as a single line holding the sum of `parts`, replacing whatever
 * was written for that day and method. An empty list clears the cell. Other days are untouched.
 */
export function setDayParts(entries: Entry[], date: string, method: PaymentMethod, parts: number[]): Entry[] {
  const kept = entries.filter((e) => !(e.date === date && e.method === method && e.scope !== 'month'))
  const amount = parts.reduce((sum, part) => sum + part, 0)
  if (amount <= 0) return kept
  kept.push({
    id: dayId(date, method),
    date,
    amount,
    method,
    note: parts.length > 1 ? SUM_NOTE + parts.map(formatNumber).join(' + ') : '',
  })
  return kept
}

/**
 * Puts dots between thousands in every figure of a cell while it is being typed:
 * "1660" -> "1.660", "500+1200" -> "500+1.200", "12500,5" -> "12.500,5".
 * A piece that is not a figure is left exactly as typed.
 */
export function groupDigits(text: string): string {
  return text
    .split('+')
    .map((piece) => {
      const match = /^(\s*)(\d[\d.]*)(,\d*)?(\s*)$/.exec(piece)
      const digits = match?.[2]
      if (!match || !digits) return piece
      return `${match[1]}${digits.replace(/\./g, '').replace(/\B(?=(\d{3})+$)/g, '.')}${match[3] ?? ''}${match[4]}`
    })
    .join('+')
}

/**
 * Where the cursor belongs after `groupDigits` changed the text: after the same number of
 * typed characters (everything but the dots) as before.
 */
export function caretAfterGrouping(typed: string, caret: number, grouped: string): number {
  let remaining = typed.slice(0, caret).replace(/\./g, '').length
  let position = 0
  while (position < grouped.length && remaining > 0) {
    if (grouped[position] !== '.') remaining -= 1
    position += 1
  }
  return position
}

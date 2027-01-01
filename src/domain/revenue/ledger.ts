import { METHOD_LABEL, type Entry } from './entry'
import { summarizeYear } from './summary'

export interface LedgerRow {
  date: string
  description: string
  amount: number
}

/**
 * The revenue book of a year, oldest first: one line per day and per payment method,
 * and one line for each whole-month total.
 */
export function ledgerRows(entries: Entry[], year: number): LedgerRow[] {
  const rows = new Map<string, LedgerRow>()
  for (const entry of entries) {
    if (Number(entry.date.slice(0, 4)) !== year) continue
    const key = `${entry.date}|${entry.scope ?? 'day'}|${entry.method}`
    let row = rows.get(key)
    if (!row) {
      const what =
        entry.scope === 'month'
          ? `Doanh thu bán hàng cả tháng ${Number(entry.date.slice(5, 7))}`
          : 'Doanh thu bán hàng trong ngày'
      row = { date: entry.date, description: `${what} (${METHOD_LABEL[entry.method].toLowerCase()})`, amount: 0 }
      rows.set(key, row)
    }
    row.amount += entry.amount
  }
  return [...rows.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.description.localeCompare(b.description, 'vi'),
  )
}

function csvCell(value: string | number): string {
  let text = String(value)
  // A note starting with = + - @ would run as a formula when the file is opened in Excel.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** One file for the year: the month-by-month summary, then every entry. Opens in Excel. */
export function toCsv(entries: Entry[], year: number): string {
  const summary = summarizeYear(entries, year)
  const rows: (string | number)[][] = [
    [`Doanh thu năm ${year}`],
    [],
    ['Tháng', 'Tiền mặt', 'Chuyển khoản', 'Tổng'],
    ...summary.months.map((m) => [`Tháng ${m.month}`, m.cash, m.transfer, m.total]),
    ['Cả năm', summary.cash, summary.transfer, summary.total],
    [],
    ['Quý', 'Tổng'],
    ...summary.quarters.map((total, i) => [`Quý ${i + 1}`, total]),
    [],
    ['Ngày', 'Số tiền', 'Hình thức', 'Ghi chú'],
    ...entries
      .filter((e) => Number(e.date.slice(0, 4)) === year)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((e) => [e.date, e.amount, METHOD_LABEL[e.method], e.note]),
  ]
  // The BOM makes Excel read the file as UTF-8, so Vietnamese accents survive.
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}

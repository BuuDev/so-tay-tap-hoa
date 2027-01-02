import { onBeforeUnmount, onMounted, reactive, ref, type Ref } from 'vue'
import { markDayOff, settings, writeNotebookCell } from '../../../../composition/shop'
import {
  formatNumber,
  formatVnd,
  meansDayOff,
  parseSum,
  type NotebookRow,
  type PaymentMethod,
  type TypingUnit,
} from '../../../../domain/revenue'
import { boxText, regroup } from './figures'

/** Every box of this table and its check has an id that starts with this. */
export const BOX_ID = 'nb-'
export const boxId = (method: PaymentMethod, index: number): string => `${BOX_ID}${method}-${index}`

export interface NotebookBoxes {
  isLast: (row: NotebookRow, method: PaymentMethod) => boolean
  isUnreadable: (row: NotebookRow, method: PaymentMethod) => boolean
  textOf: (row: NotebookRow, method: PaymentMethod) => string
  typedSum: (row: NotebookRow) => { figures: string; total: string } | null
  below: (row: NotebookRow, method: PaymentMethod) => string
  focus: (row: NotebookRow, method: PaymentMethod, input: HTMLInputElement) => void
  type: (row: NotebookRow, method: PaymentMethod, input: HTMLInputElement) => void
  leave: (row: NotebookRow, method: PaymentMethod) => void
  press: (event: KeyboardEvent, index: number, method: PaymentMethod) => void
  addFigure: (row: NotebookRow, method: PaymentMethod, input: HTMLInputElement) => void
  forget: () => void
}

/** Typing in the boxes of the table, and saving each one as it is left. */
export function useNotebookBoxes(rows: Ref<NotebookRow[]>): NotebookBoxes {
  const unit = (): TypingUnit => settings.typingUnit
  const keyOf = (row: NotebookRow, method: PaymentMethod) => `${row.date}|${method}`

  /** The text of a box while it has the cursor, and of boxes that could not be read. */
  const drafts = reactive<Record<string, string>>({})
  const unreadable = reactive<Record<string, boolean>>({})
  /** The box typed in last; the touch button for adding a figure sits under it. */
  const last = ref('')

  const isLast = (row: NotebookRow, method: PaymentMethod) => last.value === keyOf(row, method)
  const isUnreadable = (row: NotebookRow, method: PaymentMethod) => unreadable[keyOf(row, method)] === true
  const textOf = (row: NotebookRow, method: PaymentMethod) =>
    drafts[keyOf(row, method)] ?? boxText(row[method].parts, unit())

  /** The sum being typed on a day, worked out: "500 + 1.200" and "1.700.000 đ". Null for fewer than two figures. */
  function typedSum(row: NotebookRow): { figures: string; total: string } | null {
    const parts = parseSum(drafts[last.value] ?? '', unit())
    if (!last.value.startsWith(`${row.date}|`) || !parts || parts.length < 2) return null
    return {
      figures: parts.map((part) => boxText([part], unit())).join(' + '),
      total: formatVnd(parts.reduce((a, b) => a + b, 0)),
    }
  }

  /**
   * What the book holds for a box, in full; '' for nothing to add. A lone figure typed in full says it all by itself,
   * and the sum being typed is shown on a line of its own.
   */
  function below(row: NotebookRow, method: PaymentMethod): string {
    const { amount, parts } = row[method]
    if (amount === 0 || (isLast(row, method) && typedSum(row))) return ''
    // The spaces around the total do not break, so it is never torn in two.
    if (parts.length > 1)
      return `${parts.map(formatNumber).join(' + ')} =\u00a0${formatVnd(amount).replace(' ', '\u00a0')}`
    return unit() === 1 ? '' : formatVnd(amount)
  }

  function focus(row: NotebookRow, method: PaymentMethod, input: HTMLInputElement): void {
    last.value = keyOf(row, method)
    drafts[last.value] ??= boxText(row[method].parts, unit())
    input.select()
  }

  function type(row: NotebookRow, method: PaymentMethod, input: HTMLInputElement): void {
    drafts[keyOf(row, method)] = regroup(input)
    delete unreadable[keyOf(row, method)]
  }

  /** What was typed, kept in the book. False when it is not something a box can hold, or could not be saved. */
  function save(row: NotebookRow, method: PaymentMethod, text: string): 'saved' | 'not-saved' | 'unreadable' {
    // Typing "n" (nghỉ) in an empty day marks the shop as closed that day.
    if (meansDayOff(text)) return row.total === 0 && markDayOff(row.date, true) ? 'saved' : 'unreadable'
    const typed = parseSum(text, unit())
    if (typed === null) return 'unreadable'
    return writeNotebookCell(row.date, method, typed) ? 'saved' : 'not-saved'
  }

  /** Leaving a box writes it to the book. Text that is not a sum stays in the box, marked, and is not saved. */
  function leave(row: NotebookRow, method: PaymentMethod): void {
    const key = keyOf(row, method)
    const text = drafts[key]
    if (text === undefined) return
    const result = text === boxText(row[method].parts, unit()) ? 'saved' : save(row, method, text)
    if (result === 'saved') delete drafts[key]
    if (result === 'unreadable') unreadable[key] = true
  }

  /** Enter and the down arrow go to the same column of the next day; the up arrow goes back. */
  function press(event: KeyboardEvent, index: number, method: PaymentMethod): void {
    const step = event.key === 'Enter' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step === 0) return
    event.preventDefault()
    // Days marked closed have no boxes, so keep going until a day that has one.
    for (let i = index + step; i >= 0 && i < rows.value.length; i += step) {
      const next = document.getElementById(boxId(method, i))
      if (!next) continue
      next.focus()
      // Not every browser brings it out from under the bars that stay in view.
      next.scrollIntoView({ block: 'nearest' })
      return
    }
    ;(event.target as HTMLInputElement).blur()
  }

  /** Does what the "+" key does on a computer: the next figure typed is added to the ones in the box. */
  function addFigure(row: NotebookRow, method: PaymentMethod, input: HTMLInputElement): void {
    input.focus()
    const text = input.value.trimEnd()
    input.value = text === '' || text.endsWith('+') ? text : `${text}+`
    input.setSelectionRange(input.value.length, input.value.length)
    type(row, method, input)
  }

  /** Before the unit changes: what was typed in the old one would mean something else in the new. */
  function forget(): void {
    for (const key of Object.keys(drafts)) delete drafts[key]
    for (const key of Object.keys(unreadable)) delete unreadable[key]
  }

  return { isLast, isUnreadable, textOf, typedSum, below, focus, type, leave, press, addFigure, forget }
}

/** Leaves the box being typed in, which saves it, when the page goes away: the phone may never bring it back. */
export function useLeaveOnHide(): void {
  function leave() {
    const box = document.activeElement
    if (box instanceof HTMLInputElement && box.id.startsWith(BOX_ID)) box.blur()
  }
  function onHidden() {
    if (document.visibilityState === 'hidden') leave()
  }
  onMounted(() => document.addEventListener('visibilitychange', onHidden))
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onHidden)
    leave()
  })
}

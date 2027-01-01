import { caretAfterGrouping, formatParts, groupDigits, type TypingUnit } from '../../../../domain/revenue'

/** Figures as they read in a box: in the chosen unit, with dots between thousands. */
export const boxText = (parts: number[], unit: TypingUnit): string => groupDigits(formatParts(parts, unit))

/** Puts the dots in as the figure is typed ("1660" reads "1.660") and keeps the cursor where it was. */
export function regroup(input: HTMLInputElement): string {
  const typed = input.value
  const grouped = groupDigits(typed)
  if (grouped !== typed) {
    const caret = caretAfterGrouping(typed, input.selectionStart ?? typed.length, grouped)
    input.value = grouped
    input.setSelectionRange(caret, caret)
  }
  return grouped
}

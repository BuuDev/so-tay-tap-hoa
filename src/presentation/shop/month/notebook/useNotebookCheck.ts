import { computed, ref, type ComputedRef, type Ref } from 'vue'
import { saveNotebookTotal, settings } from '../../../../composition/shop'
import { formatVnd, parseSum, type TypingUnit } from '../../../../domain/revenue'
import { boxText, regroup } from './figures'

export interface NotebookCheckModel {
  text: ComputedRef<string>
  unit: ComputedRef<TypingUnit>
  /** The figure in the box, in full; '' while there is none or it cannot be read. */
  inFull: ComputedRef<string>
  unreadable: Ref<boolean>
  type: (input: HTMLInputElement) => void
  leave: () => void
}

const sumOfParts = (parts: number[]) => parts.reduce((a, b) => a + b, 0)

/** Typing the total the paper notebook itself gives for the month. */
export function useNotebookCheck(props: { yearMonth: string }): NotebookCheckModel {
  const draft = ref<string | null>(null)
  const unreadable = ref(false)
  const text = computed(() => {
    const saved = settings.notebookTotals[props.yearMonth] ?? 0
    return draft.value ?? (saved > 0 ? boxText([saved], settings.typingUnit) : '')
  })

  const unit = computed(() => settings.typingUnit)
  const inFull = computed(() => {
    const total = unreadable.value ? 0 : sumOfParts(parseSum(text.value, unit.value) ?? [])
    return total > 0 ? formatVnd(total) : ''
  })

  function type(input: HTMLInputElement): void {
    draft.value = regroup(input)
    unreadable.value = false
  }

  function leave(): void {
    if (draft.value === null) return
    const typed = parseSum(draft.value, settings.typingUnit)
    unreadable.value = typed === null
    if (typed === null) return
    if (saveNotebookTotal(props.yearMonth, sumOfParts(typed))) draft.value = null
  }

  return { text, unit, inFull, unreadable, type, leave }
}

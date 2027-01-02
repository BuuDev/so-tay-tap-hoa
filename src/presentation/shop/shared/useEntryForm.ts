import { computed, reactive, ref, watch, type ComputedRef, type Ref } from 'vue'
import { recordEntry, type EntryDraft } from '../../../composition/shop'
import type { Entry } from '../../../domain/revenue'
import { ENTRY_FORM } from './entry.texts'
import { guardEdit, holdWhile, mayDrop, mayDropEdit, type UnsavedEdit } from './unfinished'

export interface EntryFormProps {
  date: string
  editing?: Entry | null
  /** Where to keep a new entry while it is typed, so it outlives this form. Editing never touches it. */
  draft?: EntryDraft
}

export interface EntryFormModel {
  fields: ComputedRef<EntryDraft>
  /** Writing was tried without an amount; over as soon as there is one. */
  noAmount: Ref<boolean>
  leftover: Ref<boolean>
  noteOpen: Ref<boolean>
  mayClose: () => Promise<boolean>
  submit: () => void
}

/** Typing one entry and writing it to the book. `onSaved` runs once it is there, `onNoAmount` when there is none to write. */
export function useEntryForm(props: EntryFormProps, onSaved: () => void, onNoAmount: () => void): EntryFormModel {
  const own = reactive<EntryDraft>({ amount: 0, method: 'cash', note: '' })
  const fields = computed(() => (props.draft && !props.editing ? props.draft : own))
  watch(
    () => props.editing,
    (entry) =>
      Object.assign(own, { amount: entry?.amount ?? 0, method: entry?.method ?? 'cash', note: entry?.note ?? '' }),
    { immediate: true },
  )

  const noAmount = ref(false)
  watch(
    () => [fields.value.amount, props.editing],
    () => (noAmount.value = false),
  )

  /** The note is folded away until asked for, unless there is one already. */
  const noteOpen = ref(false)
  watch(
    () => props.editing,
    () => (noteOpen.value = fields.value.note !== ''),
    { immediate: true },
  )

  /** The draft was typed before this form came on screen, so it is easy to take for one already saved. */
  const leftover = ref((props.draft?.amount ?? 0) > 0)
  watch(
    () => props.draft?.amount,
    (amount) => {
      if (!amount) leftover.value = false
    },
  )

  holdWhile(() => Boolean(props.editing) || fields.value.amount > 0 || fields.value.note.trim() !== '')

  function unsavedEdit(): UnsavedEdit | null {
    const { amount } = fields.value
    if (!props.editing || amount <= 0 || amount === props.editing.amount) return null
    return { before: props.editing.amount, typed: amount }
  }
  guardEdit(unsavedEdit)

  /** Whether the sheet around this form may close; asks first when a typed amount would be lost. */
  async function mayClose(): Promise<boolean> {
    const { amount } = fields.value
    if (!props.editing) return await mayDrop(amount > 0 ? [amount] : [])
    const edit = unsavedEdit()
    return edit === null || (await mayDropEdit(edit.before, edit.typed))
  }

  function submit(): void {
    // Puts the phone's keyboard away, which would otherwise cover the message that follows.
    const box = document.activeElement
    if (box instanceof HTMLInputElement || box instanceof HTMLTextAreaElement) box.blur()
    const typed = fields.value
    if (typed.amount <= 0) {
      noAmount.value = true
      onNoAmount()
      return
    }
    const text = (props.editing ? ENTRY_FORM.changed : ENTRY_FORM.written)(typed.amount, props.date)
    if (!recordEntry({ ...typed, date: props.date, id: props.editing?.id }, text)) return
    typed.amount = 0
    typed.note = ''
    onSaved()
  }

  return { fields, noAmount, leftover, noteOpen, mayClose, submit }
}

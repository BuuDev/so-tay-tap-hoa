import { computed, onBeforeUnmount, reactive, watch } from 'vue'
import { ask } from '../../../composition/shop'
import { UNFINISHED } from './entry.texts'

const holders = reactive(new Set<symbol>())

/** Some form on screen holds typing that is not saved yet. */
export const unfinished = computed(() => holders.size > 0)

/** Counts the calling component as unfinished while `busy` is true and it is on screen. */
export function holdWhile(busy: () => boolean): void {
  const id = Symbol()
  watch(busy, (yes) => void (yes ? holders.add(id) : holders.delete(id)), { immediate: true })
  onBeforeUnmount(() => holders.delete(id))
}

/** The same question for an entry being edited: the book keeps the old amount, so nothing is lost but the change. */
export async function mayDropEdit(before: number, typed: number): Promise<boolean> {
  return await ask(UNFINISHED.edit(before, typed))
}

/** An entry on screen whose amount was changed but not saved. */
export interface UnsavedEdit {
  before: number
  typed: number
}

const edits = new Set<() => UnsavedEdit | null>()

/** Lets `leaveScreen` find the change the calling component holds, while it is on screen. */
export function guardEdit(edit: () => UnsavedEdit | null): void {
  edits.add(edit)
  onBeforeUnmount(() => edits.delete(edit))
}

/** Runs `go`, which opens another screen or another day; asks first when that would drop a changed entry. */
export async function leaveScreen(go: () => void): Promise<void> {
  for (const edit of edits) {
    const unsaved = edit()
    if (unsaved && !(await mayDropEdit(unsaved.before, unsaved.typed))) return
  }
  go()
}

/** Asks before typed amounts are thrown away; with none, there is nothing to ask. */
export async function mayDrop(amounts: number[]): Promise<boolean> {
  return amounts.length === 0 || (await ask(UNFINISHED.added(amounts)))
}

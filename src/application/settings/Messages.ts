import { ref, type Ref } from 'vue'
import type { AccountQuestion } from '../account/accountQuestion'

/** What the button on a message takes back: one change, or a whole restored backup. */
export type UndoKind = 'change' | 'restore'

/** What the app says on its own account, whatever screen is open. The screens put it into words. */
export type AppMessage =
  | { code: 'save-failed' }
  | { code: 'undone' }
  /** `count` entries were in the file; the whole book has `total` now. */
  | { code: 'restored'; count: number; total: number }

/** Time to read a short line, and to reach for the button of one that has it. */
const SHORT_MS = 5000
const LONG_MS = 8000

export interface Toast {
  kind: 'ok' | 'error'
  /** A screen gives its own words. */
  text: string | AppMessage
  undo?: () => void
  /** 'change' when left out. */
  undoKind?: UndoKind
}

export interface Question {
  title: string
  text: string
  yes: string
  /** The button that declines; "Không" when left out. */
  no?: string
  danger?: boolean
}

export type OpenQuestion = (Question | AccountQuestion) & { answer: (yes: boolean) => void }

/** What the app says to the person, and the yes/no questions it asks. */
export class Messages {
  readonly toast: Ref<Toast | null> = ref(null)
  /** Asked in a large dialog, in place of the browser's own small confirm box. */
  readonly question: Ref<OpenQuestion | null> = ref(null)
  private toastTimer: ReturnType<typeof setTimeout> | undefined

  /** Trouble stays until it is put away or another message takes its place: what to do about it is in there. */
  notify(kind: Toast['kind'], text: Toast['text'], undo?: () => void, undoKind?: UndoKind): void {
    clearTimeout(this.toastTimer)
    this.toast.value = { kind, text, undo, undoKind }
    if (kind === 'error') return
    this.toastTimer = setTimeout(() => (this.toast.value = null), undo ? LONG_MS : SHORT_MS)
  }

  /**
   * Every failed save is reported in the same words instead of lost quietly. When it was taking something
   * back that failed, `undo` keeps the button there to try again.
   */
  notifySaveFailed(undo?: () => void, undoKind?: UndoKind): void {
    this.notify('error', { code: 'save-failed' }, undo, undoKind)
  }

  notifyUndone(): void {
    this.notify('ok', { code: 'undone' })
  }

  dismiss(): void {
    clearTimeout(this.toastTimer)
    this.toast.value = null
  }

  ask(question: Question | AccountQuestion): Promise<boolean> {
    return new Promise((resolve) => {
      this.question.value = {
        ...question,
        answer: (yes) => {
          this.question.value = null
          resolve(yes)
        },
      }
    })
  }
}

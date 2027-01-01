import { reactive } from 'vue'
import type { PaymentMethod } from '../../domain/revenue'

/** What is typed in the form for a new entry and not written to the book yet. */
export interface EntryDraft {
  amount: number
  method: PaymentMethod
  note: string
}

/** The Today screen's unsaved typing, kept while the person looks at another screen. Never stored. */
export class TodayDraft {
  /** The form types straight into it. */
  readonly typed = reactive<EntryDraft & { day: 'today' | 'yesterday' }>({
    day: 'today',
    amount: 0,
    method: 'cash',
    note: '',
  })

  /** Keeps unsaved typing on the day it was meant for, or drops it once the form can no longer offer that day. */
  moveOn(byOneDay: boolean): void {
    if (this.typed.amount === 0 && this.typed.note === '') return
    if (byOneDay && this.typed.day === 'today') this.typed.day = 'yesterday'
    else Object.assign(this.typed, { day: 'today', amount: 0, method: 'cash', note: '' })
  }
}

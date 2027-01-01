import { ref, type Ref } from 'vue'
import { addDays } from '../../domain/shared/dates'
import type { Clock } from '../ports'
import type { TodayDraft } from '../revenue/TodayDraft'

/** The screens with a tab of their own. */
export type MainView = 'today' | 'month' | 'year' | 'tax' | 'settings'
/** Signing in covers the screen it was asked for on, and gives way to that same screen again. */
export type ViewName = MainView | 'signin'

/** Which screen is open, and the day, month and year the screens show. */
export class Navigation {
  readonly view: Ref<ViewName> = ref('today')
  /** Today on the device's calendar. Refreshed when the app comes back to the front, so it survives midnight. */
  readonly today: Ref<string>
  readonly viewMonth: Ref<string>
  readonly viewYear: Ref<number>
  /** How the Month screen shows a month: the calendar, or the table for copying a paper notebook in. */
  readonly monthMode: Ref<'calendar' | 'notebook'> = ref('calendar')

  private beforeSignIn: MainView = 'today'

  constructor(
    private readonly clock: Clock,
    private readonly draft: TodayDraft,
  ) {
    const today = clock.today()
    this.today = ref(today)
    this.viewMonth = ref(today.slice(0, 7))
    this.viewYear = ref(Number(today.slice(0, 4)))
  }

  openSignIn(): void {
    if (this.view.value === 'signin') return
    this.beforeSignIn = this.view.value
    this.view.value = 'signin'
  }

  /** Back to the screen signing in was opened from. Does nothing once the person has left it. */
  leaveSignIn(): void {
    if (this.view.value === 'signin') this.view.value = this.beforeSignIn
  }

  /** When a new month or year has begun, screens showing the one that was current move on with it. */
  refreshToday(): void {
    const before = this.today.value
    const now = this.clock.today()
    this.today.value = now
    if (this.viewMonth.value === before.slice(0, 7)) this.viewMonth.value = now.slice(0, 7)
    if (this.viewYear.value === Number(before.slice(0, 4))) this.viewYear.value = Number(now.slice(0, 4))
    if (now > before) this.draft.moveOn(now === addDays(before, 1))
  }
}

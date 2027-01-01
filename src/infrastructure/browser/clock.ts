import type { Clock } from '../../application/ports'
import { todayLocal } from '../../domain/shared/dates'

/** The device's own clock and calendar. */
export class BrowserClock implements Clock {
  now(): Date {
    return new Date()
  }

  today(): string {
    return todayLocal(this.now())
  }
}

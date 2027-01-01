import { setDayOff } from '../../domain/revenue'
import type { ShopSettings } from '../settings/ShopSettings'

/** Marks a day as closed (nothing sold) or takes the mark away. */
export class MarkDayOff {
  constructor(private readonly settings: ShopSettings) {}

  isOff(date: string): boolean {
    return this.settings.current.daysOff.includes(date)
  }

  execute(date: string, off: boolean): boolean {
    if (this.isOff(date) === off) return true
    return this.settings.update({ daysOff: setDayOff(this.settings.current.daysOff, date, off) })
  }
}

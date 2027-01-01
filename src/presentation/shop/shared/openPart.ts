import { nextTick } from 'vue'
import { view, type ViewName } from '../../../composition/shop'
import { leaveScreen } from './unfinished'

/** The parts of a screen that a button on another screen leads to, by the id of their element. */
export const PARTS = {
  account: 'account-part',
  backup: 'backup-part',
  installGuide: 'install-guide',
  shopDetails: 'shop-details',
  calendar: 'calendar-part',
  months: 'months-part',
} as const

/**
 * Opens a screen right at the part a button promised, unfolding it if it is folded. Like every way out of a screen
 * it asks before a changed entry is dropped; `prepare` runs only once the person does leave.
 */
export async function openPart(screen: ViewName, part: keyof typeof PARTS, prepare?: () => void): Promise<void> {
  let left = false
  await leaveScreen(() => {
    prepare?.()
    view.value = screen
    left = true
  })
  if (!left) return
  // A new screen first goes to its top (App.vue); only then is there something to scroll to.
  await nextTick()
  const element = document.getElementById(PARTS[part])
  if (element instanceof HTMLDetailsElement) element.open = true
  element?.scrollIntoView({ block: 'start' })
}

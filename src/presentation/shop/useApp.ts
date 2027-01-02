import { computed, ref, watch, watchEffect, type Ref, type ComputedRef } from 'vue'
import { settings, view, type ViewName } from '../../composition/shop'
import { APP, SCREENS } from './app.texts'
import { monthPeriod, taxPeriod, yearPeriod, type Period } from './shared/periods'
import { leaveScreen } from './shared/unfinished'
import { SIGN_IN_TEXTS } from './signin/signin.texts'

/** The screens that show one month or one year at a time. */
const PERIODS: Partial<Record<ViewName, Readonly<Ref<Period>>>> = {
  month: monthPeriod,
  year: yearPeriod,
  tax: taxPeriod,
}

/** How a screen comes in: a tab fades, the sign-in screen slides in from the right and back out to the left. */
export type ScreenMotion = '' | 'switch' | 'push' | 'pop'

export interface AppModel {
  shopName: ComputedRef<string>
  /** What the bar at the top says, and the quieter line under it. */
  title: ComputedRef<string>
  subtitle: ComputedRef<string | undefined>
  /** The screen has its name in large letters on the page itself; the bar need not say it again. */
  namedOnPage: ComputedRef<boolean>
  period: ComputedRef<Period | null>
  /** '' for the screen the app starts on: that one is simply there. */
  motion: Readonly<Ref<ScreenMotion>>
  open: (name: ViewName) => void
}

/** Which screen is open, and what goes with opening one. */
export function useApp(): AppModel {
  const shopName = computed(() => settings.shopName || APP.name)
  const period = computed(() => PERIODS[view.value]?.value ?? null)
  const namedOnPage = computed(() => view.value === 'settings')
  const title = computed(() => {
    if (view.value === 'signin') return SIGN_IN_TEXTS.title
    return namedOnPage.value ? shopName.value : SCREENS[view.value].title
  })
  const subtitle = computed(() => (view.value === 'signin' || namedOnPage.value ? undefined : shopName.value))

  watchEffect(() => {
    document.documentElement.dataset.scale = settings.fontScale
  })

  // However a screen was opened, it starts at its top; `openPart` then goes on to the part it was asked for.
  const toTop = () => window.scrollTo({ top: 0 })
  watch(view, toTop, { flush: 'post' })

  const motion = ref<ScreenMotion>('')
  watch(view, (to, from) => (motion.value = to === 'signin' ? 'push' : from === 'signin' ? 'pop' : 'switch'))

  function open(name: ViewName) {
    if (view.value === name) toTop()
    else void leaveScreen(() => (view.value = name))
  }

  return { shopName, title, subtitle, namedOnPage, period, motion, open }
}

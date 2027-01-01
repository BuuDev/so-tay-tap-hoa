import { computed, watch, watchEffect, type Ref, type ComputedRef } from 'vue'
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

export interface AppModel {
  shopName: ComputedRef<string>
  title: ComputedRef<string>
  period: ComputedRef<Period | null>
  open: (name: ViewName) => void
}

/** Which screen is open, and what goes with opening one. */
export function useApp(): AppModel {
  const shopName = computed(() => settings.shopName || APP.name)
  const period = computed(() => PERIODS[view.value]?.value ?? null)
  const title = computed(() => (view.value === 'signin' ? SIGN_IN_TEXTS.title : SCREENS[view.value].title))

  watchEffect(() => {
    document.documentElement.dataset.scale = settings.fontScale
  })

  // However a screen was opened, it starts at its top; `openPart` then goes on to the part it was asked for.
  const toTop = () => window.scrollTo({ top: 0 })
  watch(view, toTop, { flush: 'post' })

  function open(name: ViewName) {
    if (view.value === name) toTop()
    else void leaveScreen(() => (view.value = name))
  }

  return { shopName, title, period, open }
}

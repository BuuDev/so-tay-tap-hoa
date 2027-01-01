import { computed, type ComputedRef } from 'vue'
import { entries, isInstalled, notify, settings, updateSettings } from '../../../composition/shop'
import { sync } from '../../../composition/sync'
import { isKeptByAccount } from '../../../domain/account/bookPlace'
import type { FontScale, Settings } from '../../../domain/settings/settings'
import type { TaxRules } from '../../../domain/tax'
import { bookPlace, hasNoPhone } from '../shared/bookPlace'
import { carryOver, type CarryOver } from './installGuide.texts'
import { RULES_TEXTS, SHOP_TEXTS } from './settings.texts'
import type { ShopInfo } from './useShopInfo'

export interface SettingsViewModel {
  settings: Settings
  hasAccounts: boolean
  installed: boolean
  keptByAccount: ComputedRef<boolean>
  carry: ComputedRef<CarryOver | null>
  chooseFontScale: (fontScale: FontScale) => void
  saveShop: (shop: ShopInfo) => void
  saveRules: (rules: TaxRules | null) => void
}

export function useSettingsView(): SettingsViewModel {
  const hasAccounts = sync !== null
  /** The account is keeping the book right now, so a backup file is only an extra. */
  const keptByAccount = computed(() => isKeptByAccount(bookPlace.value))

  /** How to bring the book along to the home screen; null while there is no book to bring. */
  const carry = computed(() =>
    entries.value.length > 0 ? carryOver(bookPlace.value, hasAccounts, hasNoPhone.value) : null,
  )

  function chooseFontScale(fontScale: FontScale) {
    updateSettings({ fontScale })
  }

  function saveShop(shop: ShopInfo) {
    updateSettings(shop, SHOP_TEXTS.saved)
  }

  /** `rules` is null when what was typed cannot be a threshold or a rate. */
  function saveRules(rules: TaxRules | null) {
    if (rules) updateSettings(rules, RULES_TEXTS.saved)
    else notify('error', RULES_TEXTS.invalid)
  }

  return {
    settings,
    hasAccounts,
    installed: isInstalled(),
    keptByAccount,
    carry,
    chooseFontScale,
    saveShop,
    saveRules,
  }
}

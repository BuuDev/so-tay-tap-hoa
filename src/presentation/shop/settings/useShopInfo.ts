import { reactive, watch } from 'vue'
import type { Settings } from '../../../domain/settings/settings'
import { holdWhile } from '../shared/unfinished'

export type ShopInfo = Pick<Settings, 'shopName' | 'ownerName' | 'taxCode' | 'address'>

const KEYS = ['shopName', 'ownerName', 'taxCode', 'address'] as const

const pick = (from: ShopInfo): ShopInfo => ({
  shopName: from.shopName,
  ownerName: from.ownerName,
  taxCode: from.taxCode,
  address: from.address,
})

export interface ShopInfoModel {
  draft: ShopInfo
  trimmed: () => ShopInfo
}

/** The shop's details while they are typed; `saved` is how the book has them. */
export function useShopInfo(saved: () => ShopInfo): ShopInfoModel {
  const draft = reactive(pick(saved()))

  // They can arrive from another device of the same account while this screen is open.
  watch(
    () => KEYS.map((key) => saved()[key]),
    () => Object.assign(draft, pick(saved())),
  )

  holdWhile(() => KEYS.some((key) => draft[key].trim() !== saved()[key]))

  function trimmed(): ShopInfo {
    return {
      shopName: draft.shopName.trim(),
      ownerName: draft.ownerName.trim(),
      taxCode: draft.taxCode.trim(),
      address: draft.address.trim(),
    }
  }

  return { draft, trimmed }
}

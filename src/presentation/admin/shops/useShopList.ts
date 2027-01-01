import { computed, ref, type Ref, type ComputedRef } from 'vue'
import { filterShops, sortShops, type ShopSortKey, type SortDirection } from '../../../domain/account/shopList'
import type { ShopSummary } from '../../../domain/account/shops'

export interface ShopSort {
  key: ShopSortKey
  direction: SortDirection
}

/** Names and numbers read from the start; for dates and counts the newest and the most matter first. */
const FIRST_DIRECTION: Record<ShopSortKey, SortDirection> = {
  phone: 'asc',
  shopName: 'asc',
  createdAt: 'desc',
  lastSignInAt: 'desc',
  lastSyncedAt: 'desc',
  entryCount: 'desc',
}

export interface ShopListModel {
  query: Ref<string>
  onlyLocked: Ref<boolean>
  sort: Ref<ShopSort | null>
  visible: ComputedRef<ShopSummary[]>
  sortBy: (key: ShopSortKey) => void
  pickSort: (key: ShopSortKey | null) => void
  turnSort: () => void
}

/** Which shops are shown, and in what order: the order they came in until a column is picked. */
export function useShopList(shops: Readonly<Ref<ShopSummary[]>>): ShopListModel {
  const query = ref('')
  const onlyLocked = ref(false)
  const sort = ref<ShopSort | null>(null)

  const visible = computed(() => {
    const found = filterShops(shops.value, { query: query.value, onlyLocked: onlyLocked.value })
    return sort.value ? sortShops(found, sort.value.key, sort.value.direction) : found
  })

  /** Null goes back to the order the shops came in. */
  function pickSort(key: ShopSortKey | null) {
    sort.value = key && { key, direction: FIRST_DIRECTION[key] }
  }

  function turnSort() {
    if (sort.value) sort.value = { ...sort.value, direction: sort.value.direction === 'asc' ? 'desc' : 'asc' }
  }

  /** A column title: the first press sorts by it, the next ones turn the order round. */
  function sortBy(key: ShopSortKey) {
    if (sort.value?.key === key) turnSort()
    else pickSort(key)
  }

  return { query, onlyLocked, sort, visible, sortBy, pickSort, turnSort }
}

// Reading the admin list: searching, filtering, sorting, and seeing who is running out of room.
// Only the app uses this, not the admin function.
import { normalizePhone } from './account'
import type { ShopSummary } from './shops'

/** For comparing names: "Tạp hoá Cô Đào" and "tap hoa co dao" become the same. */
const plainText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim()

/** Any part of a number is enough, and the start of one may also be written the "+84" way. */
function hasPhone(phone: string, query: string): boolean {
  const typed = normalizePhone(query)
  if (!/^\+?\d+$/.test(typed)) return false
  if (phone.includes(typed)) return true
  // "+84" alone is the start of every number; a bare "84" may just as well be digits from the middle of one.
  const code = /^(?:\+84(\d*)|84(\d+))$/.exec(typed)
  return code !== null && phone.startsWith(`0${code[1] ?? code[2]}`)
}

export interface ShopFilter {
  /** Part of a phone number or of a name; blank for every shop. */
  query: string
  onlyLocked: boolean
}

/** The shops that match, in the order they came. */
export function filterShops(shops: readonly ShopSummary[], { query, onlyLocked }: ShopFilter): ShopSummary[] {
  const name = plainText(query)
  return shops.filter(
    (shop) =>
      (!onlyLocked || shop.locked) &&
      (name === '' || plainText(shop.shopName).includes(name) || hasPhone(shop.phone, query)),
  )
}

export type ShopSortKey = 'phone' | 'shopName' | 'createdAt' | 'lastSignInAt' | 'lastSyncedAt' | 'entryCount'
export type SortDirection = 'asc' | 'desc'

const names = new Intl.Collator('vi', { numeric: true })

/** What a shop is sorted by; null when it has nothing there. */
function sortValue(shop: ShopSummary, key: ShopSortKey): string | number | null {
  if (key === 'entryCount') return shop.entryCount
  if (key === 'phone' || key === 'shopName') return shop[key].trim() || null
  const at = shop[key]
  return at ? Date.parse(at) : null
}

/** A sorted copy. Shops with nothing to sort by come last either way, and equal ones keep their order. */
export function sortShops(shops: readonly ShopSummary[], key: ShopSortKey, direction: SortDirection): ShopSummary[] {
  const sign = direction === 'asc' ? 1 : -1
  return [...shops].sort((left, right) => {
    const a = sortValue(left, key)
    const b = sortValue(right, key)
    if (a === null || b === null) return Number(a === null) - Number(b === null)
    return sign * (typeof a === 'number' && typeof b === 'number' ? a - b : names.compare(String(a), String(b)))
  })
}

/** From this share of the room on, it is time to do something about it. */
const NEARLY_FULL = 0.8

export function isNearlyFull(used: number, limit: number): boolean {
  return used >= limit * NEARLY_FULL
}

import type { ShopSortKey } from '../../../domain/account/shopList'
import { COLUMN_TEXTS } from './shops.texts'

/** What the list can be sorted by, in the order of the columns. */
export const SORT_COLUMNS: readonly { label: string; sort: ShopSortKey }[] = [
  { label: COLUMN_TEXTS.phone, sort: 'phone' },
  { label: COLUMN_TEXTS.shopName, sort: 'shopName' },
  { label: COLUMN_TEXTS.createdAt, sort: 'createdAt' },
  { label: COLUMN_TEXTS.lastSignInAt, sort: 'lastSignInAt' },
  { label: COLUMN_TEXTS.lastSyncedAt, sort: 'lastSyncedAt' },
  { label: COLUMN_TEXTS.entryCount, sort: 'entryCount' },
]

const sortOf = (label: string) => SORT_COLUMNS.find((column) => column.label === label)?.sort

/** In the order of the cells in ShopRow. Those without `sort` cannot be sorted by. */
export const COLUMNS: readonly { label: string; sort?: ShopSortKey }[] = [
  COLUMN_TEXTS.phone,
  COLUMN_TEXTS.shopName,
  COLUMN_TEXTS.status,
  COLUMN_TEXTS.createdAt,
  COLUMN_TEXTS.lastSignInAt,
  COLUMN_TEXTS.lastSyncedAt,
  COLUMN_TEXTS.entryCount,
  COLUMN_TEXTS.room,
  COLUMN_TEXTS.actions,
].map((label) => ({ label, sort: sortOf(label) }))

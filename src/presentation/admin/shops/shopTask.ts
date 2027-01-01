import type { ShopSummary } from '../../../domain/account/shops'

/** What a button of one shop asks for. */
export type ShopAction = 'changePhone' | 'reset' | 'lock' | 'unlock' | 'delete'

/** What the dialog is open for. Unlocking asks nothing, so it is not here. */
export type ShopTask =
  /** Choosing what to do. */
  | { kind: 'actions'; shop: ShopSummary }
  | { kind: Exclude<ShopAction, 'unlock'>; shop: ShopSummary }
  /** The number is changed; a new password is the advised next step. */
  | { kind: 'phoneChanged'; shop: ShopSummary }
  /** What to hand to the shop's owner. `phone` is '' for an account that has none. */
  | { kind: 'handout'; title: string; phone: string; password: string }

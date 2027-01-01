import { nextTick, ref, shallowRef, type ShallowRef, type Ref } from 'vue'
import type { Admin } from '../../../composition/admin'
import type { ShopSummary } from '../../../domain/account/shops'
import type { Failure } from '../shared/problems'
import { deletedText, HANDOUT_TEXTS, lockedText, TASK_TEXTS, unlockedText } from './shops.texts'
import type { ShopAction, ShopTask } from './shopTask'
import type { AdminWork } from './useAdminWork'

export interface ShopTasksModel {
  task: ShallowRef<ShopTask | null>
  failure: Ref<Failure | null>
  open: (next: ShopTask | null) => void
  close: () => void
  forgetFailure: () => void
  manage: (shop: ShopSummary) => void
  ask: (kind: ShopAction, shop: ShopSummary) => void | Promise<void>
  lock: (shop: ShopSummary) => Promise<void>
  reset: (shop: ShopSummary, password: string) => Promise<void>
  changePhone: (shop: ShopSummary, typed: string) => Promise<void>
  remove: (shop: ShopSummary, typed: string) => Promise<void>
}

/** What is done to one shop, each through a dialog of its own. */
export function useShopTasks(admin: Admin, { busy, notice, attempt }: AdminWork): ShopTasksModel {
  const task = shallowRef<ShopTask | null>(null)
  /** What went wrong in the open dialog. */
  const failure = ref<Failure | null>(null)

  function open(next: ShopTask | null) {
    failure.value = null
    task.value = next
  }

  /** `work` gives the dialog to go on with, or null to close. */
  async function carryOut(work: () => Promise<ShopTask | null>) {
    if (busy.value) return
    const asked = task.value
    let next: ShopTask | null = null
    failure.value = null
    const why = await attempt(async () => {
      next = await work()
    })
    // The buttons of the page come alive again first, so that closing can give the focus back to one of them.
    await nextTick()
    if (!why) open(next)
    else if (task.value === asked) failure.value = why
    else notice.value = { tone: 'error', text: why.text }
  }

  const unlock = (shop: ShopSummary) =>
    carryOut(async () => {
      await admin.setLocked(shop.id, false)
      notice.value = { tone: 'ok', text: unlockedText(shop) }
      return null
    })

  return {
    task,
    failure,
    open,
    close: () => open(null),
    forgetFailure: () => (failure.value = null),

    manage: (shop: ShopSummary) => open({ kind: 'actions', shop }),
    ask: (kind: ShopAction, shop: ShopSummary) => (kind === 'unlock' ? unlock(shop) : open({ kind, shop })),

    lock: (shop: ShopSummary) =>
      carryOut(async () => {
        await admin.setLocked(shop.id, true)
        notice.value = { tone: 'ok', text: lockedText(shop) }
        return null
      }),

    reset: (shop: ShopSummary, password: string) =>
      carryOut(async () => {
        await admin.resetPassword(shop.id, password)
        return { kind: 'handout', title: HANDOUT_TEXTS.reset, phone: shop.phone, password }
      }),

    changePhone: (shop: ShopSummary, typed: string) =>
      carryOut(async () => {
        const phone = await admin.changePhone(shop.id, typed)
        return { kind: 'phoneChanged', shop: { ...shop, phone, mismatch: false } }
      }),

    async remove(shop: ShopSummary, typed: string) {
      await carryOut(async () => {
        await admin.deleteShop(shop.id, typed)
        notice.value = { tone: 'ok', text: deletedText(shop) }
        return null
      })
      // The usual words speak of a phone number, which this account does not have.
      if (failure.value?.field === 'confirmation' && !shop.phone) {
        failure.value = { ...failure.value, text: TASK_TEXTS.deleteWrongCode }
      }
    },
  }
}

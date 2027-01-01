import { ref, type Ref } from 'vue'
import type { Admin } from '../../../composition/admin'
import type { Failure } from '../shared/problems'
import { HANDOUT_TEXTS } from './shops.texts'
import type { ShopTask } from './shopTask'
import type { AdminWork } from './useAdminWork'

export interface CreateShopModel {
  phone: Ref<string>
  password: Ref<string>
  failure: Ref<Failure | null>
  create: () => Promise<void>
  forgetFailure: () => void
}

/** `onCreated` gets what to hand to the shop's owner. */
export function useCreateShop(
  admin: Admin,
  { busy, attempt }: AdminWork,
  onCreated: (handout: ShopTask) => void,
): CreateShopModel {
  const phone = ref('')
  const password = ref('')
  const failure = ref<Failure | null>(null)

  async function create() {
    if (busy.value) return
    failure.value = null
    failure.value = await attempt(async () => {
      const made = await admin.createShop(phone.value, password.value)
      onCreated({ kind: 'handout', title: HANDOUT_TEXTS.created, phone: made, password: password.value })
      phone.value = ''
      password.value = ''
    })
  }

  return { phone, password, failure, create, forgetFailure: () => (failure.value = null) }
}

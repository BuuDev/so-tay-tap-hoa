import { ref, watch, type Ref } from 'vue'
import type { Admin } from '../../../composition/admin'
import { explain } from '../shared/problems'

export interface LoginViewModel {
  email: Ref<string>
  password: Ref<string>
  busy: Ref<boolean>
  problem: Ref<string>
  signIn: () => Promise<void>
}

/** `reason` tells why the person has to sign in again, or ''. Once it works, `admin.email` is set. */
export function useLoginView(admin: Admin, reason: () => string): LoginViewModel {
  const email = ref('')
  const password = ref('')
  const busy = ref(false)
  const problem = ref('')
  // A visit that ends shows this form first, and only then says why.
  watch(reason, (why) => (problem.value = why), { immediate: true })

  async function signIn() {
    if (busy.value) return
    busy.value = true
    problem.value = ''
    try {
      await admin.signIn(email.value, password.value)
    } catch (error) {
      problem.value = explain(error)
    } finally {
      busy.value = false
    }
  }

  return { email, password, busy, problem, signIn }
}

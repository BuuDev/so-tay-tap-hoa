import { ref, type Ref } from 'vue'
import type { Admin, PasswordChange } from '../../../composition/admin'
import { explain, PASSWORD_CHANGES } from '../shared/problems'

type Field = 'current' | 'next'
/** The box each answer is about; "network" is about neither. */
const FIELDS: Partial<Record<PasswordChange, Field>> = {
  'wrong-current': 'current',
  'bad-password': 'next',
  'guessable-password': 'next',
  'same-password': 'next',
}

export interface ChangePasswordModel {
  current: Ref<string>
  next: Ref<string>
  busy: Ref<boolean>
  failure: Ref<{ text: string; field: Field | null } | null>
  problemAt: (field: Field) => string | undefined
  change: () => Promise<void>
  forgetFailure: () => void
}

/**
 * The administrator's own password. `onDone` hears what to say once it is changed; `onSignedOut` hears why when the
 * visit turned out to have ended.
 */
export function useChangePassword(
  admin: Admin,
  onDone: (text: string) => void,
  onSignedOut: (why: string) => void,
): ChangePasswordModel {
  const current = ref('')
  const next = ref('')
  const busy = ref(false)
  const failure = ref<{ text: string; field: Field | null } | null>(null)

  const problemAt = (field: Field) => (failure.value?.field === field ? failure.value.text : undefined)

  async function change() {
    if (busy.value) return
    busy.value = true
    failure.value = null
    try {
      const answer = await admin.changePassword(current.value, next.value)
      if (answer === 'ok') onDone(PASSWORD_CHANGES.ok)
      else failure.value = { text: PASSWORD_CHANGES[answer], field: FIELDS[answer] ?? null }
    } catch (error) {
      const why = explain(error)
      if (admin.email.value === null) onSignedOut(why)
      else failure.value = { text: why, field: null }
    } finally {
      busy.value = false
    }
  }

  return {
    current,
    next,
    busy,
    failure,
    problemAt,
    change,
    forgetFailure: () => (failure.value = null),
  }
}

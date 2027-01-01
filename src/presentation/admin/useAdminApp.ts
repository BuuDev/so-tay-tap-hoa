import { onMounted, ref, type Ref } from 'vue'
import type { Admin } from '../../composition/admin'
import type { Notice } from './shared/notice'
import { explain } from './shared/problems'

export interface AdminAppModel {
  email: Ref<string | null>
  starting: Ref<boolean>
  busy: Ref<boolean>
  reason: Ref<string>
  notice: Ref<Notice | null>
  changingPassword: Ref<boolean>
  signedOut: (why: string) => void
  signOut: () => Promise<void>
  passwordChanged: (text: string) => void
}

/** The frame of the admin page: picking up a visit, ending it, and what is said about either. */
export function useAdminApp(admin: Admin | null): AdminAppModel {
  const email = admin?.email ?? ref<string | null>(null)
  const starting = ref(admin !== null)
  const busy = ref(false)
  /** Shown on the sign-in form. */
  const reason = ref('')
  /** Shown above the list of shops. */
  const notice = ref<Notice | null>(null)
  const changingPassword = ref(false)

  onMounted(async () => {
    try {
      await admin?.start()
    } catch (error) {
      reason.value = explain(error)
    } finally {
      starting.value = false
    }
  })

  function signedOut(why: string) {
    reason.value = why
    notice.value = null
    changingPassword.value = false
  }

  async function signOut() {
    if (!admin || busy.value) return
    busy.value = true
    notice.value = null
    try {
      await admin.signOut()
      signedOut('')
    } catch (error) {
      notice.value = { tone: 'error', text: explain(error) }
    } finally {
      busy.value = false
    }
  }

  function passwordChanged(text: string) {
    changingPassword.value = false
    notice.value = { tone: 'ok', text }
  }

  return { email, starting, busy, reason, notice, changingPassword, signedOut, signOut, passwordChanged }
}

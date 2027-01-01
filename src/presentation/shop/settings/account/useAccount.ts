import { computed, ref, type ComputedRef, type Ref } from 'vue'
import { ask, notify } from '../../../../composition/shop'
import { sync, type Account, type SyncStatus } from '../../../../composition/sync'
import { isSignedIn } from '../../../../domain/account/bookPlace'
import { bookPlace } from '../../shared/bookPlace'
import { ACCOUNT_LOCKED } from '../../shared/signedOut.texts'
import { ACCOUNT_TEXTS, signOutQuestion } from './account.texts'

export interface AccountModel {
  account: ComputedRef<Account | null>
  status: ComputedRef<SyncStatus>
  waiting: ComputedRef<number>
  signedIn: ComputedRef<boolean>
  busy: Ref<boolean>
  storeNow: () => Promise<void>
  signOut: () => Promise<void>
}

/** The account on this device: who is signed in, how far the book is stored, and signing out. */
export function useAccount(): AccountModel {
  const account = computed(() => sync?.account.value ?? null)
  const status = computed(() => sync?.status.value ?? 'none')
  const waiting = computed(() => sync?.pendingCount.value ?? 0)
  const signedIn = computed(() => isSignedIn(bookPlace.value))

  const busy = ref(false)

  async function storeNow() {
    if (!sync) return
    await sync.run()
    if (sync.status.value === 'synced') notify('ok', ACCOUNT_TEXTS.storeNowDone)
    else if (sync.status.value === 'waiting') notify('error', ACCOUNT_TEXTS.storeNowFailed)
    else if (sync.status.value === 'locked') notify('error', ACCOUNT_LOCKED)
  }

  async function signOut() {
    if (!sync || busy.value) return
    if (!(await ask(signOutQuestion(waiting.value, account.value?.phone ?? '')))) return
    busy.value = true
    try {
      await sync.signOut()
      notify('ok', ACCOUNT_TEXTS.signedOut)
    } catch (error) {
      console.error(error)
      notify('error', ACCOUNT_TEXTS.signOutFailed)
    } finally {
      busy.value = false
    }
  }

  return { account, status, waiting, signedIn, busy, storeNow, signOut }
}

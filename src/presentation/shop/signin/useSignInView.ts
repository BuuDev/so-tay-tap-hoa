import { onBeforeUnmount, ref, shallowRef, type Ref } from 'vue'
import { ask, leaveSignIn, notify } from '../../../composition/shop'
import { AuthError, sync, type EnterResult } from '../../../composition/sync'
import { isPhone } from '../../../domain/account/account'
import {
  NOT_ENTERED,
  SIGN_IN_PROBLEMS,
  SIGN_IN_TEXTS,
  switchQuestion,
  type SignInNotice,
  type SignInProblem,
} from './signin.texts'

const problemOf = (error: unknown): SignInProblem =>
  error instanceof AuthError && error.problem !== 'taken' ? error.problem : 'other'

interface SignInFields {
  phone: Ref<string>
  password: Ref<string>
  showPassword: Ref<boolean>
  notice: Ref<SignInNotice | null>
}

export interface SignInViewModel extends SignInFields {
  /**
   * The phone number of the account this device's book belonged to when the screen opened, '' when it has none;
   * null without an account. It stays as it was, or the words would change while the account is being joined.
   */
  accountPhone: string | null
  busy: Ref<boolean>
  submit: () => Promise<void>
}

// Signing in goes on when its screen is left, so these outlive it: coming back must not send a second time, and
// the answer belongs on the screen that is open by then.
const busy = ref(false)
let screen: SignInFields | null = null

function tellFailure(text: string): void {
  if (screen) screen.notice.value = { at: 'form', tone: 'error', text }
  else notify('error', `${SIGN_IN_TEXTS.failed} ${text}`)
}

/** The person just said no themselves, so nothing needs telling once they are on another screen. */
function tellDeclined(text: string, tone: SignInNotice['tone'] = 'info'): void {
  if (screen) screen.notice.value = { at: 'form', tone, text }
}

/** The changes of the account this device had go with it, so only the person can say so. */
async function mayLoseOld(old: string): Promise<boolean> {
  if (await ask(switchQuestion(sync?.pendingCount.value ?? 0, old))) return true
  // Nothing went wrong, but changes are still waiting to be stored, so this is more than a note.
  tellDeclined(SIGN_IN_TEXTS.notSwitched(old), 'warning')
  if (screen) {
    // An account without a number has none to offer; what was typed is then better than an empty box.
    if (old) screen.phone.value = old
    screen.password.value = ''
  }
  return false
}

function finish(result: EnterResult): void {
  if (result === 'ok') {
    notify('ok', SIGN_IN_TEXTS.done)
    leaveSignIn()
    return
  }
  if (screen) screen.showPassword.value = false
  if (result === 'declined' || result === 'unsent') tellDeclined(NOT_ENTERED.declined)
  else tellFailure(NOT_ENTERED[result])
}

async function enter(phone: string, password: string): Promise<void> {
  if (!sync) return
  let result = await sync.signIn(phone, password)
  if (result === 'unsent') {
    if (!(await mayLoseOld(sync.account.value?.phone ?? ''))) return
    result = await sync.signIn(phone, password, true)
  }
  finish(result)
}

/** What is missing before anything can be sent, said at the box it is missing from. */
function missing(phone: string, password: string): SignInNotice | null {
  if (!isPhone(phone)) return { at: 'phone', tone: 'error', text: SIGN_IN_TEXTS.badPhone }
  if (password === '') return { at: 'password', tone: 'error', text: SIGN_IN_TEXTS.noPassword }
  return null
}

/** Signing in. Once it worked, the screen it was opened from comes back; otherwise the person stays here. */
export function useSignInView(): SignInViewModel {
  const accountPhone = sync?.account.value?.phone ?? null
  const fields: SignInFields = {
    phone: ref(accountPhone ?? ''),
    password: ref(''),
    showPassword: ref(false),
    notice: shallowRef(null),
  }
  screen = fields
  onBeforeUnmount(() => {
    if (screen === fields) screen = null
  })

  async function submit() {
    if (!sync || busy.value) return
    // Puts the phone's keyboard away, which would otherwise cover what is said next.
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
    const phone = fields.phone.value
    const password = fields.password.value
    fields.notice.value = missing(phone, password)
    if (fields.notice.value) return
    busy.value = true
    try {
      await enter(phone, password)
    } catch (error) {
      console.error(error)
      tellFailure(SIGN_IN_PROBLEMS[problemOf(error)])
    } finally {
      busy.value = false
    }
  }

  return { ...fields, accountPhone, busy, submit }
}

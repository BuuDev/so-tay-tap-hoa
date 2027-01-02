// @vitest-environment happy-dom
// Signing in as a screen of its own, in the whole app: how it opens, how it is left, and what it does to the book.
// Only the account service is made up; everything between it and the screens is the real thing.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_SYNC_STATE, type Account, type AuthProblem } from '../../application/ports'
import type { BookChange, Entry } from '../../domain/revenue'
import { LocalSyncStateRepository } from '../../infrastructure/localStorage/syncStateStorage'
import { QUESTION_NO, questionText } from './shared/accountQuestions.texts'
import { SIGNED_OUT, SIGN_IN_AGAIN } from './shared/signedOut.texts'
import { APP, SCREENS } from './app.texts'
import { ACCOUNT_TEXTS } from './settings/account/account.texts'
import { NOT_ENTERED, SIGN_IN_PROBLEMS, SIGN_IN_TEXTS, switchQuestion } from './signin/signin.texts'

enableAutoUnmount(afterEach)

const service = vi.hoisted(() => ({
  auth: { current: vi.fn(), signUp: vi.fn(), signIn: vi.fn(), signOut: vi.fn() },
  remote: { pullEntries: vi.fn(), pushEntries: vi.fn(), pullShop: vi.fn(), pushShop: vi.fn() },
}))
vi.mock('../../infrastructure/supabase', () => ({ connectSupabase: () => service }))

const PHONE = '0912345678'
const ACCOUNT: Account = { id: 'u1', phone: PHONE }
const PASSWORD = 'mat-khau-dai'
const MINE: Entry = { id: 'a', date: '2026-03-10', amount: 100_000, method: 'cash', note: '' }

/** What the account received, in the order it was sent. */
let received: BookChange[]
/** Whom the account service takes this device for. */
let current: Account | null

/**
 * `remembered`: this device was signed out of that account; `signedIn`: it still is signed in to it;
 * `waiting`: that account has not received the entry of this device yet.
 */
const load = async ({
  book = [MINE],
  remembered = null as Account | null,
  signedIn = false,
  waiting = false,
}: { book?: Entry[]; remembered?: Account | null; signedIn?: boolean; waiting?: boolean } = {}) => {
  vi.resetModules()
  if (remembered) {
    const pending = waiting ? { [MINE.id]: { id: MINE.id, entry: MINE } } : {}
    const { id: accountId, phone } = remembered
    new LocalSyncStateRepository().save({ ...EMPTY_SYNC_STATE, accountId, phone, pending })
  }
  current = signedIn ? remembered : null
  const store = await import('../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  store.dismissToast()
  const { sync, AuthError } = await import('../../composition/sync')
  if (!sync) throw new Error('The app has no account service')
  const wrapper = mount((await import('./App.vue')).default, { attachTo: document.body })
  await flushPromises()
  const find = (name: string, within: string) => wrapper.findAll(`${within} button`).find((b) => b.text() === name)
  const press = async (name: string, within = 'main') => {
    const button = find(name, within)
    if (!button) throw new Error(`No button "${name}" in ${within}`)
    await button.trigger('click')
    await flushPromises()
  }
  const openTab = (name: keyof typeof SCREENS) => press(SCREENS[name].label, 'nav')
  const fill = async () => {
    await wrapper.get('#account-phone').setValue(PHONE)
    await wrapper.get('#account-password').setValue(PASSWORD)
  }
  const submit = async () => {
    await fill()
    await wrapper.get('main form').trigger('submit')
    await flushPromises()
  }
  const fail = (problem: AuthProblem) => service.auth.signIn.mockRejectedValueOnce(new AuthError(problem))
  const question = () => {
    const dialog = wrapper.findAll<HTMLDialogElement>('dialog').find((d) => d.element.open)
    return dialog?.text() ?? null
  }
  return { store, sync, wrapper, find, press, openTab, fill, submit, fail, question }
}
type App = Awaited<ReturnType<typeof load>>

/** What keeps the account's book off this device although the password was right. */
const NO_BOOK: [result: 'unreachable' | 'unsaved', breakIt: () => void][] = [
  ['unreachable', () => service.remote.pullEntries.mockRejectedValue(new Error('no network'))],
  [
    'unsaved',
    // The whole storage: happy-dom keeps its first setItem, so a spy on the prototype would never run.
    () =>
      vi.stubGlobal('localStorage', {
        getItem: () => null,
        setItem: () => {
          throw new Error('full')
        },
      }),
  ],
]

/** The two screens signing in is offered on, each with the state of the account that offers it there. */
const WAYS = [
  ['Settings', 'settings', SIGN_IN_TEXTS.title, null],
  ['Settings, signed out', 'settings', SIGN_IN_AGAIN, ACCOUNT],
  ['Today, signed out', 'today', SIGN_IN_AGAIN, ACCOUNT],
] as const

const goToSignIn = async (app: App, from: 'settings' | 'today', button: string) => {
  await app.openTab(from)
  await app.press(button)
}

beforeEach(() => {
  localStorage.clear()
  received = []
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  // Never the real service, whatever .env.local of this machine says.
  vi.stubEnv('VITE_SUPABASE_URL', 'http://account.invalid')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'made-up')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  for (const method of [...Object.values(service.auth), ...Object.values(service.remote)]) method.mockReset()
  service.auth.current.mockImplementation(async () => current)
  service.auth.signIn.mockImplementation(async () => (current = ACCOUNT))
  service.auth.signOut.mockImplementation(async () => void (current = null))
  service.remote.pullEntries.mockResolvedValue([])
  service.remote.pullShop.mockResolvedValue(null)
  service.remote.pushShop.mockResolvedValue('2026-03-10T05:00:00Z')
  service.remote.pushEntries.mockImplementation(async (changes: BookChange[]) => void received.push(...changes))
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('opening the app', () => {
  it.each([
    ['without an account', null],
    ['signed out', ACCOUNT],
  ])('%s starts at Today, where an entry can be written', async (_name, remembered) => {
    const { store, wrapper, press } = await load({ book: [], remembered })
    expect(store.view.value).toBe('today')
    expect(wrapper.find('#account-password').exists()).toBe(false)
    await wrapper.get('input#today-amount').setValue('250000')
    await press('Ghi vào sổ')
    expect(store.entries.value.map((e) => e.amount)).toEqual([250_000])
    expect(store.view.value).toBe('today')
    expect(service.auth.signIn).not.toHaveBeenCalled()
  })
})

describe.each(WAYS)('signing in from %s', (_name, from, button, remembered) => {
  const open = async () => {
    const app = await load({ remembered })
    await goToSignIn(app, from, button)
    return app
  }

  it('opens the sign-in screen, without the tabs', async () => {
    const { store, wrapper } = await open()
    expect(store.view.value).toBe('signin')
    expect(wrapper.find('#account-phone').exists()).toBe(true)
    expect(wrapper.find('#account-password').exists()).toBe(true)
    expect(wrapper.find('nav').exists()).toBe(false)
  })
  it('goes back to that screen, with the tabs, by the button at the top', async () => {
    const { store, wrapper, press } = await open()
    await press(APP.back, 'header')
    expect(store.view.value).toBe(from)
    expect(wrapper.find('#account-password').exists()).toBe(false)
    expect(wrapper.get('nav [aria-current="page"]').text()).toBe(SCREENS[from].label)
    expect(service.auth.signIn).not.toHaveBeenCalled()
  })
  it('goes back to that screen by itself once signed in, and says so', async () => {
    const app = await open()
    await app.submit()
    // A device with a book of its own asks first; one that was signed out of this account does not.
    if (remembered === null) await app.press('Thêm vào tài khoản', 'dialog')
    expect(service.auth.signIn).toHaveBeenCalledExactlyOnceWith(PHONE, PASSWORD)
    expect(app.store.view.value).toBe(from)
    expect(app.store.toast.value).toMatchObject({ kind: 'ok', text: SIGN_IN_TEXTS.done })
    expect(app.wrapper.text()).toContain(SIGN_IN_TEXTS.done)
    await app.openTab('settings')
    const card = app.wrapper.get('#account-part')
    expect(card.text()).toContain(PHONE)
    expect(card.get('[role="status"]').text()).toBe(ACCOUNT_TEXTS.stored)
    expect(app.find(ACCOUNT_TEXTS.signOut, '#account-part')).toBeDefined()
  })
})

describe('the question about the book on this device', () => {
  const ask = async () => {
    const app = await load()
    await goToSignIn(app, 'settings', SIGN_IN_TEXTS.title)
    await app.submit()
    return app
  }

  it('comes on the sign-in screen, before anything is sent', async () => {
    const { store, question } = await ask()
    expect(question()).toContain('1 khoản')
    expect(store.view.value).toBe('signin')
    expect(received).toEqual([])
  })
  it('"Không" stays there, signed out, with the book as it was', async () => {
    const { store, sync, wrapper, press, question } = await ask()
    await press(QUESTION_NO, 'dialog')
    expect(question()).toBeNull()
    expect(store.view.value).toBe('signin')
    // Saying no is a choice, not a failure: it is told as news, not as an alarm.
    expect(wrapper.get('main [role="status"]').text()).not.toBe('')
    expect(wrapper.find('main [role="alert"]').exists()).toBe(false)
    expect(sync.status.value).toBe('none')
    expect(sync.account.value).toBeNull()
    expect(current).toBeNull()
    expect(store.entries.value).toEqual([MINE])
    expect(received).toEqual([])
    await press(APP.back, 'header')
    expect(wrapper.get('#account-part').text()).toContain(ACCOUNT_TEXTS.why)
    // And it is still what the device keeps.
    vi.resetModules()
    expect((await import('../../composition/shop')).entries.value).toEqual([MINE])
  })
  it('yes goes back and sends the entries of this device to the account', async () => {
    const { store, sync, press } = await ask()
    await press('Thêm vào tài khoản', 'dialog')
    expect(store.view.value).toBe('settings')
    expect(received).toEqual([{ id: MINE.id, entry: MINE }])
    expect(store.entries.value).toEqual([MINE])
    expect(sync.status.value).toBe('synced')
  })
  it('is not asked with an empty book', async () => {
    const app = await load({ book: [] })
    await goToSignIn(app, 'settings', SIGN_IN_TEXTS.title)
    await app.submit()
    expect(app.question()).toBeNull()
    expect(app.store.view.value).toBe('settings')
  })
})

describe('signing in that does not work', () => {
  it.each(['wrong', 'network'] as const)('stays and says why, then works: %s', async (problem) => {
    const app = await load({ remembered: ACCOUNT })
    await goToSignIn(app, 'today', SIGN_IN_AGAIN)
    app.fail(problem)
    await app.submit()
    expect(app.store.view.value).toBe('signin')
    expect(app.wrapper.get('main [role="alert"]').text()).toBe(SIGN_IN_PROBLEMS[problem])
    expect(app.sync.status.value).toBe('signed-out')
    expect(app.store.entries.value).toEqual([MINE])
    await app.submit()
    expect(service.auth.signIn).toHaveBeenCalledTimes(2)
    expect(app.store.view.value).toBe('today')
  })
  it.each(['wrong', 'locked', 'network', 'other'] as const)(
    'does not say on its own screen that it is about signing in: %s',
    async (problem) => {
      const app = await load({ remembered: ACCOUNT })
      await goToSignIn(app, 'today', SIGN_IN_AGAIN)
      app.fail(problem)
      await app.submit()
      expect(app.wrapper.get('main [role="alert"]').text()).toBe(SIGN_IN_PROBLEMS[problem])
      expect(app.wrapper.text()).not.toContain(SIGN_IN_TEXTS.failed)
    },
  )
  it.each(NO_BOOK)("says so there when the account's book did not get here: %s", async (result, breakIt) => {
    const app = await load({ book: [] })
    await goToSignIn(app, 'settings', SIGN_IN_TEXTS.title)
    breakIt()
    await app.submit()
    expect(app.store.view.value).toBe('signin')
    expect(app.wrapper.get('main [role="alert"]').text()).toBe(NOT_ENTERED[result])
    expect(app.wrapper.text()).not.toContain(SIGN_IN_TEXTS.failed)
  })
  it('sends once however often it is pressed', async () => {
    const app = await load({ remembered: ACCOUNT })
    await goToSignIn(app, 'today', SIGN_IN_AGAIN)
    let refuse: (error: Error) => void = () => {}
    service.auth.signIn.mockImplementation(() => new Promise((_resolve, reject) => (refuse = reject)))
    await app.fill()
    const form = app.wrapper.get('main form')
    await Promise.all([form.trigger('submit'), form.trigger('submit')])
    await form.trigger('submit')
    expect(service.auth.signIn).toHaveBeenCalledTimes(1)
    refuse(new Error('no answer'))
    await flushPromises()
    expect(app.wrapper.get('main [role="alert"]').text()).toBe(SIGN_IN_PROBLEMS.other)
    expect(service.auth.signIn).toHaveBeenCalledTimes(1)
  })
})

describe('leaving while signing in is still going on', () => {
  /** Sends, goes back before the answer and opens Month; `accept` and `refuse` then give the answer. */
  const leave = async (remembered: Account | null) => {
    const app = await load({ remembered })
    await goToSignIn(app, 'settings', remembered ? SIGN_IN_AGAIN : SIGN_IN_TEXTS.title)
    let accept: (account: Account) => void = () => {}
    let refuse: (error: Error) => void = () => {}
    service.auth.signIn.mockImplementation(
      () =>
        new Promise((resolve, reject) => {
          accept = resolve
          refuse = reject
        }),
    )
    await app.submit()
    await app.press(APP.back, 'header')
    await app.openTab('month')
    const { AuthError } = await import('../../composition/sync')
    return {
      ...app,
      accept: async () => {
        current = ACCOUNT
        accept(ACCOUNT)
        await flushPromises()
      },
      refuse: async (problem: AuthProblem) => {
        refuse(new AuthError(problem))
        await flushPromises()
      },
    }
  }
  const comeBack = async (app: App) => goToSignIn(app, 'settings', SIGN_IN_AGAIN)
  const sendButton = (app: App) => app.wrapper.get('main form button[type="submit"]')

  it('keeps the person on the screen opened since', async () => {
    const app = await leave(ACCOUNT)
    await app.accept()
    expect(app.store.view.value).toBe('month')
    expect(app.sync.status.value).toBe('synced')
  })
  it.each(['wrong', 'locked', 'network', 'other'] as const)(
    'tells on that screen why it did not work: %s',
    async (problem) => {
      const app = await leave(ACCOUNT)
      expect(app.wrapper.find('.toast').exists()).toBe(false)
      await app.refuse(problem)
      expect(app.store.toast.value?.kind).toBe('error')
      expect(app.wrapper.get('.toast .text').text()).toBe(`${SIGN_IN_TEXTS.failed} ${SIGN_IN_PROBLEMS[problem]}`)
      expect(app.store.view.value).toBe('month')
      expect(app.store.entries.value).toEqual([MINE])
    },
  )
  it.each(NO_BOOK)("tells there when the account's book did not get here: %s", async (result, breakIt) => {
    const app = await leave(null)
    breakIt()
    await app.accept()
    const asked = questionText({ code: 'join', phone: PHONE, previousPhone: '', count: 1 })
    await app.press(asked.yes, 'dialog')
    expect(app.store.toast.value?.kind).toBe('error')
    expect(app.wrapper.get('.toast .text').text()).toBe(`${SIGN_IN_TEXTS.failed} ${NOT_ENTERED[result]}`)
    expect(app.store.view.value).toBe('month')
    expect(app.store.entries.value).toEqual([MINE])
    expect(app.sync.account.value).toBeNull()
  })
  it('still asks about the book on this device, over that screen', async () => {
    const app = await leave(null)
    expect(app.question()).toBeNull()
    await app.accept()
    const asked = questionText({ code: 'join', phone: PHONE, previousPhone: '', count: 1 })
    expect(app.question()).toContain(asked.title)
    expect(app.store.view.value).toBe('month')
    expect(received).toEqual([])
    await app.press(asked.yes, 'dialog')
    expect(app.store.view.value).toBe('month')
    expect(app.sync.status.value).toBe('synced')
    expect(received).toEqual([{ id: MINE.id, entry: MINE }])
  })
  it('shows it is still going on when the screen is opened again, and sends nothing more', async () => {
    const app = await leave(ACCOUNT)
    await comeBack(app)
    expect(sendButton(app).text()).toBe(SIGN_IN_TEXTS.signingIn)
    expect(sendButton(app).attributes('aria-busy')).toBe('true')
    await app.submit()
    expect(service.auth.signIn).toHaveBeenCalledTimes(1)
    await app.accept()
    expect(service.auth.signIn).toHaveBeenCalledTimes(1)
    expect(app.store.view.value).toBe('settings')
    expect(app.sync.status.value).toBe('synced')
  })
  it('can be tried again on the reopened screen once the first try has failed', async () => {
    const app = await leave(ACCOUNT)
    await comeBack(app)
    await app.refuse('network')
    expect(app.wrapper.get('main [role="alert"]').text()).toBe(SIGN_IN_PROBLEMS.network)
    expect(sendButton(app).text()).toBe(SIGN_IN_TEXTS.signIn)
    await app.submit()
    expect(service.auth.signIn).toHaveBeenCalledTimes(2)
  })
})

describe('"Không" to changing from an account without a phone number', () => {
  const OLD: Account = { id: 'u0', phone: '' }

  it.each([
    ['with changes it has not received', true, switchQuestion(1, '').title],
    [
      'with everything stored',
      false,
      questionText({ code: 'switch', phone: PHONE, previousPhone: '', count: 1 }).title,
    ],
  ])('leaves the number just typed in its box: %s', async (_name, waiting, title) => {
    const app = await load({ remembered: OLD, waiting })
    await goToSignIn(app, 'settings', ACCOUNT_TEXTS.signIn)
    await app.submit()
    expect(app.question()).toContain(title)
    await app.press(QUESTION_NO, 'dialog')
    expect(app.question()).toBeNull()
    expect(app.store.view.value).toBe('signin')
    expect(app.wrapper.get<HTMLInputElement>('#account-phone').element.value).toBe(PHONE)
    expect(app.sync.account.value).toEqual(OLD)
    expect(app.store.entries.value).toEqual([MINE])
    expect(received).toEqual([])
  })
})

describe('"Không" to changing accounts while the old one has changes waiting', () => {
  it.each([
    ['with a phone number', '0987654321'],
    ['without one', ''],
  ])('leaves a warning, not an alarm: old account %s', async (_name, phone) => {
    const app = await load({ remembered: { id: 'u0', phone }, waiting: true })
    await goToSignIn(app, 'settings', phone ? SIGN_IN_AGAIN : ACCOUNT_TEXTS.signIn)
    await app.submit()
    expect(app.question()).toContain(switchQuestion(1, phone).title)
    await app.press(QUESTION_NO, 'dialog')
    const notice = app.wrapper.get('main [role="status"]')
    expect(notice.text()).toBe(SIGN_IN_TEXTS.notSwitched(phone))
    expect(notice.classes()).toContain('warning')
    expect(app.wrapper.find('main [role="alert"]').exists()).toBe(false)
  })
})

describe('the account part of Settings', () => {
  const names = (app: App) => app.wrapper.findAll('#account-part button').map((b) => b.text())
  const settings = async (remembered: Account | null, signedIn = false) => {
    const app = await load({ remembered, signedIn })
    await app.openTab('settings')
    return app
  }

  it.each<[string, Account | null, boolean]>([
    ['without an account', null, false],
    ['signed out', ACCOUNT, false],
    ['signed out, no phone number', { id: 'u1', phone: '' }, false],
    ['signed in', ACCOUNT, true],
  ])('has no box to type in: %s', async (_name, remembered, signedIn) => {
    const { wrapper } = await settings(remembered, signedIn)
    expect(wrapper.get('#account-part').findAll('input, form')).toHaveLength(0)
  })
  it('offers "Đăng nhập" without an account', async () => {
    const app = await settings(null)
    expect(names(app)).toEqual([ACCOUNT_TEXTS.signIn])
    expect(app.wrapper.get('#account-part').text()).not.toContain(SIGNED_OUT)
  })
  it('says it is signed out and offers "Đăng nhập lại"', async () => {
    const app = await settings(ACCOUNT)
    expect(names(app)).toEqual([SIGN_IN_AGAIN])
    expect(app.wrapper.get('#account-part').text()).toContain(SIGNED_OUT)
  })
  it('offers no signing in while signed in', async () => {
    const app = await settings(ACCOUNT, true)
    expect(names(app)).toContain(ACCOUNT_TEXTS.signOut)
    expect(names(app)).not.toContain(ACCOUNT_TEXTS.signIn)
    expect(names(app)).not.toContain(SIGN_IN_AGAIN)
  })
  it('offers a quieter "Đăng nhập" when signed out of an account without a phone number', async () => {
    const app = await settings({ id: 'u1', phone: '' })
    expect(names(app)).toEqual([ACCOUNT_TEXTS.signIn])
    expect(app.find(ACCOUNT_TEXTS.signIn, '#account-part')?.classes()).not.toContain('primary')
    const text = app.wrapper.get('#account-part').text()
    expect(text).toContain(SIGNED_OUT)
    expect(text).not.toMatch(/đăng nhập (bằng|lại) số|hãy đăng nhập/i)
    await app.press(ACCOUNT_TEXTS.signIn)
    expect(app.store.view.value).toBe('signin')
  })
  it('shows its main button as the main one otherwise', async () => {
    const app = await settings(null)
    expect(app.find(ACCOUNT_TEXTS.signIn, '#account-part')?.classes()).toContain('primary')
  })
})

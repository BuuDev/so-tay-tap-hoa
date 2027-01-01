// @vitest-environment happy-dom
// The sign-in screen by itself: where the cursor goes, what the keyboard is told, what is said and in which order.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { SIGN_IN_PROBLEMS, SIGN_IN_TEXTS } from './signin.texts'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

/** `phone`: of the account this device remembers; null without one. */
const open = async (phone: string | null) => {
  vi.resetModules()
  const signIn = vi.fn(async () => 'ok')
  fake.sync = {
    account: ref(phone === null ? null : { id: 'u1', phone }),
    status: ref(phone === null ? 'none' : 'signed-out'),
    pendingCount: ref(0),
    signIn,
  }
  const wrapper = mount((await import('./SignInView.vue')).default, { attachTo: document.body })
  await flushPromises()
  const phoneBox = wrapper.get<HTMLInputElement>('#account-phone')
  const passwordBox = wrapper.get<HTMLInputElement>('#account-password')
  return { wrapper, phoneBox, passwordBox, signIn }
}

/** Every element the page was moved to, in order. */
let shown: Element[]

beforeEach(() => {
  localStorage.clear()
  shown = []
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
    shown.push(this)
  })
})
afterEach(() => vi.restoreAllMocks())

describe('where the cursor starts', () => {
  it.each([
    ['without an account', null],
    ['with an account that has no number', ''],
    ['with a number that is not whole', '091234'],
  ])('in the phone number %s', async (_name, phone) => {
    const { phoneBox } = await open(phone)
    expect(phoneBox.element.value).toBe(phone ?? '')
    expect(document.activeElement).toBe(phoneBox.element)
  })
  it('in the password when the number is filled in already', async () => {
    const { phoneBox, passwordBox } = await open('0912345678')
    expect(phoneBox.element.value).toBe('0912345678')
    expect(document.activeElement).toBe(passwordBox.element)
  })
})

describe('the boxes', () => {
  it('bring up digits for the number and let the phone fill both in', async () => {
    const { phoneBox, passwordBox } = await open(null)
    expect(phoneBox.attributes()).toMatchObject({ inputmode: 'numeric', autocomplete: 'username' })
    expect(passwordBox.attributes()).toMatchObject({ type: 'password', autocomplete: 'current-password' })
  })
  it('let the keyboard send from the password', async () => {
    const { passwordBox } = await open(null)
    expect(passwordBox.attributes('enterkeyhint')).toBe('go')
  })
  it.each([
    ['a number that is not whole', '091234', 'mat-khau-dai', SIGN_IN_TEXTS.badPhone],
    ['no password', '0912345678', '', SIGN_IN_TEXTS.noPassword],
  ])('send nothing with %s', async (_name, phone, password, problem) => {
    const { wrapper, phoneBox, passwordBox, signIn } = await open(null)
    await phoneBox.setValue(phone)
    await passwordBox.setValue(password)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(signIn).not.toHaveBeenCalled()
    expect(wrapper.get('[role="alert"]').text()).toBe(problem)
  })
})

const PHONE = '0912345678'
const PASSWORD = 'mat-khau-dai'
type Screen = Awaited<ReturnType<typeof open>>

const send = async (
  { wrapper, phoneBox, passwordBox }: Screen,
  phone: string,
  password: string,
  from = passwordBox,
) => {
  await phoneBox.setValue(phone)
  await passwordBox.setValue(password)
  from.element.focus()
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}

describe('sending', () => {
  it.each(['phoneBox', 'passwordBox'] as const)('puts the keyboard away: typing in %s', async (box) => {
    const screen = await open(null)
    screen.signIn.mockImplementation(() => new Promise(() => {}))
    await send(screen, PHONE, PASSWORD, screen[box])
    expect(screen.signIn).toHaveBeenCalledTimes(1)
    expect(document.activeElement).not.toBeInstanceOf(HTMLInputElement)
  })
  it('brings what went wrong into view, every time', async () => {
    const screen = await open(null)
    screen.signIn.mockRejectedValue(new Error('no answer'))
    for (const _try of [1, 2]) {
      shown = []
      await send(screen, PHONE, PASSWORD)
      const alert = screen.wrapper.get('[role="alert"]')
      expect(alert.text()).toBe(SIGN_IN_PROBLEMS.other)
      expect(shown).toHaveLength(1)
      // The notice itself, or a wrapper with nothing else in it.
      expect(shown[0]?.contains(alert.element)).toBe(true)
      expect(shown[0]?.textContent?.trim()).toBe(SIGN_IN_PROBLEMS.other)
    }
    expect(document.activeElement).not.toBeInstanceOf(HTMLInputElement)
  })
})

describe('something missing', () => {
  const described = (screen: Screen, box: Screen['phoneBox']) => {
    const ids = (box.attributes('aria-describedby') ?? '').split(' ').filter(Boolean)
    return ids.map((id) => screen.wrapper.get(`[id="${id}"]`).text()).join(' ')
  }

  it.each([
    ['empty', ''],
    ['nine digits', '091234567'],
    ['eleven digits', '09123456789'],
    ['not starting with 0', '9123456789'],
  ])('in the number is said at the number, where the cursor goes: %s', async (_name, phone) => {
    const screen = await open(null)
    await send(screen, phone, PASSWORD)
    expect(screen.signIn).not.toHaveBeenCalled()
    expect(described(screen, screen.phoneBox)).toBe(SIGN_IN_TEXTS.badPhone)
    expect(screen.phoneBox.attributes('aria-invalid')).toBe('true')
    expect(screen.passwordBox.attributes('aria-invalid')).toBeUndefined()
    expect(document.activeElement).toBe(screen.phoneBox.element)
  })
  it('in the password is said at the password, where the cursor goes', async () => {
    const screen = await open(null)
    await send(screen, PHONE, '', screen.phoneBox)
    expect(screen.signIn).not.toHaveBeenCalled()
    expect(described(screen, screen.passwordBox)).toBe(SIGN_IN_TEXTS.noPassword)
    expect(screen.passwordBox.attributes('aria-invalid')).toBe('true')
    expect(screen.phoneBox.attributes('aria-invalid')).toBeUndefined()
    expect(document.activeElement).toBe(screen.passwordBox.element)
  })
  it('is no longer said once it is filled in and sent', async () => {
    const screen = await open(null)
    await send(screen, '0912', PASSWORD)
    await send(screen, PHONE, PASSWORD)
    expect(screen.signIn).toHaveBeenCalledTimes(1)
    expect(screen.wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(screen.phoneBox.attributes('aria-invalid')).toBeUndefined()
  })
})

describe('what stands around the boxes', () => {
  it.each([
    ['without an account', null, SIGN_IN_TEXTS.noAccount],
    ['signed out', PHONE, SIGN_IN_TEXTS.forgot],
    ['signed out of an account without a number', '', SIGN_IN_TEXTS.forgot],
  ])('is one paragraph alone after the button: %s', async (_name, phone, words) => {
    const { wrapper } = await open(phone)
    const button = wrapper.get('button[type="submit"]').element
    const isAfter = (element: Element) =>
      Boolean(button.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
    const after = wrapper.findAll('form *').filter((e) => isAfter(e.element) && e.text() !== '')
    expect(after.map((e) => e.text())).toEqual([words])
    // And neither paragraph stands anywhere else on the screen.
    const all = wrapper.text()
    expect([SIGN_IN_TEXTS.noAccount, SIGN_IN_TEXTS.forgot].filter((text) => all.includes(text))).toEqual([words])
  })
  it('says after the button that an account is not needed', async () => {
    const { wrapper } = await open(null)
    const words = wrapper.findAll('p').find((p) => p.text().includes(SIGN_IN_TEXTS.noAccount))
    if (!words) throw new Error('It is not said that an account is not needed')
    const button = wrapper.get('button[type="submit"]')
    expect(button.text()).toBe(SIGN_IN_TEXTS.signIn)
    const order = button.element.compareDocumentPosition(words.element)
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  it('names the number of the book on a device that was signed out', async () => {
    const { wrapper } = await open(PHONE)
    const words = wrapper.findAll('p').find((p) => p.text().includes(PHONE))
    expect(words?.text()).toBe(SIGN_IN_TEXTS.ownBook(PHONE))
  })
  it('sends an account without a number to the administrator, not to signing in with one', async () => {
    const { wrapper } = await open('')
    const words = wrapper.findAll('p').find((p) => p.text() === SIGN_IN_TEXTS.ownBook(''))
    expect(words?.text()).toContain('người quản trị')
    const text = wrapper.text().replace(/chưa đăng nhập lại được/gi, '')
    expect(text).not.toMatch(/đăng nhập (bằng|lại|cùng)|hãy đăng nhập/i)
  })
})

// @vitest-environment happy-dom
// The account part of Settings for an account without a phone number: no sentence may have a hole in it.
// Only the sense is checked here, not the exact words.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import type { EnterResult, SyncStatus } from '../../../../composition/sync'
import { ACCOUNT_TEXTS } from './account.texts'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

const PHONE = '0987654321'

const load = async (phone: string, status: SyncStatus, waiting = 0) => {
  vi.resetModules()
  const signIn = vi.fn(async (): Promise<EnterResult> => 'unsent')
  fake.sync = {
    account: ref({ id: 'u1', phone }),
    status: ref(status),
    pendingCount: ref(waiting),
    run: async () => {},
    signIn,
    signOut: async () => {},
  }
  const AccountCard = (await import('./AccountCard.vue')).default
  const SignInView = (await import('../../signin/SignInView.vue')).default
  const { view } = await import('../../../../composition/shop')
  const AppQuestion = (await import('../../shared/AppQuestion.vue')).default
  const Screen = defineComponent({
    setup: () => () => [h(view.value === 'signin' ? SignInView : AccountCard), h(AppQuestion)],
  })
  const wrapper = mount(Screen, { attachTo: document.body })
  /** Every sentence of the account part or the sign-in screen, whichever is open, not the labels of its boxes. */
  const sentences = () =>
    wrapper
      .getComponent(view.value === 'signin' ? SignInView : AccountCard)
      .findAll('p, [role="status"], [role="alert"]')
      .map((p) => p.text())
  const enter = async () => {
    await press(phone ? 'Đăng nhập lại' : 'Đăng nhập')
    await wrapper.get('#account-phone').setValue('0912345678')
    await wrapper.get('#account-password').setValue('mat-khau-dai')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
  }
  const press = async (name: string) => {
    const button = wrapper.findAll('button').find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  return { wrapper, sentences, enter, press, signIn }
}

const ADMINISTRATOR = 'người quản trị'

/** Saying that the account has no phone number is fine; leaving a gap where it would be, or asking for it, is not. */
const expectWhole = (sentence: string) => {
  expect(sentence).not.toBe('')
  expect(sentence).not.toMatch(/\s[.,]| {2}|undefined|null/)
  // A missing number at the very end leaves no double space behind.
  expect(sentence).not.toMatch(/(?<!không có )số( điện thoại)?$/i)
  expect(sentence).not.toMatch(/đăng nhập (bằng|lại) số/i)
  expect(sentence).not.toMatch(/\d{10}/)
}

beforeEach(() => localStorage.clear())

describe('an account without a phone number', () => {
  it.each<[SyncStatus, number]>([
    ['synced', 0],
    ['syncing', 1],
    ['waiting', 0],
    ['waiting', 2],
    ['locked', 0],
  ])('reads whole while signed in: %s, %i waiting', async (status, waiting) => {
    const { sentences } = await load('', status, waiting)
    expect(sentences().length).toBeGreaterThan(1)
    for (const sentence of sentences()) expectWhole(sentence)
  })
  it.each<SyncStatus>(['synced', 'syncing', 'waiting'])(
    'sends the person to the administrator for using another device: %s',
    async (status) => {
      const { sentences } = await load('', status)
      const aboutOthers = sentences().filter((s) => s.toLowerCase().includes('máy khác'))
      expect(aboutOthers).toHaveLength(1)
      expect(aboutOthers[0]).toContain(ADMINISTRATOR)
    },
  )
  it('reads whole once signed out', async () => {
    const { sentences } = await load('', 'signed-out')
    for (const sentence of sentences()) expectWhole(sentence)
  })
  it('sends the person to the administrator for signing in again once signed out', async () => {
    const { sentences } = await load('', 'signed-out')
    // The sentence about whose book this is, not the one about a forgotten password.
    expect(sentences()[0]).toContain(ADMINISTRATOR)
  })
  it.each([0, 2])('reads whole and names the administrator before signing out, %i waiting', async (waiting) => {
    const { wrapper, press } = await load('', waiting > 0 ? 'waiting' : 'synced', waiting)
    await press(ACCOUNT_TEXTS.signOut)
    const dialog = wrapper.get<HTMLDialogElement>('dialog')
    expect(dialog.element.open).toBe(true)
    for (const part of dialog.findAll('h2, p')) expectWhole(part.text())
    expect(dialog.text()).toContain(ADMINISTRATOR)
  })
  it('reads whole when another account would take over its unsent changes, and after "Không"', async () => {
    const { wrapper, sentences, enter, press, signIn } = await load('', 'signed-out', 3)
    await enter()
    const dialog = wrapper.get<HTMLDialogElement>('dialog')
    expect(dialog.element.open).toBe(true)
    expect(dialog.text()).toContain('3 thay đổi')
    expect(dialog.text()).toContain(ADMINISTRATOR)
    for (const part of dialog.findAll('h2, p')) expectWhole(part.text())
    await press('Không')
    expect(signIn).toHaveBeenCalledTimes(1)
    expect(wrapper.get('[role="status"]').text()).toContain(ADMINISTRATOR)
    for (const sentence of sentences()) expectWhole(sentence)
  })
})

describe('an account with a phone number', () => {
  it.each<SyncStatus>(['synced', 'syncing', 'waiting', 'locked', 'signed-out'])('shows it: %s', async (status) => {
    const { sentences } = await load(PHONE, status)
    expect(sentences().filter((s) => s.includes(PHONE))).toHaveLength(1)
  })
  it('names it before its unsent changes are lost, and after "Không"', async () => {
    const { wrapper, enter, press } = await load(PHONE, 'signed-out', 3)
    await enter()
    expect(wrapper.get('dialog').text()).toContain(PHONE)
    await press('Không')
    expect(wrapper.get('[role="status"]').text()).toContain(PHONE)
  })
})

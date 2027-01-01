// @vitest-environment happy-dom
// What the account part of Settings says about the book, and when it offers to store it at once.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import type { EnterResult, SyncStatus } from '../../../../composition/sync'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({
  sync: null as unknown,
  AuthError: class extends Error {
    constructor(readonly problem: string) {
      super(problem)
    }
  },
}))
vi.mock('../../../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: fake.AuthError,
}))

const load = async (first: SyncStatus, waiting = 0) => {
  vi.resetModules()
  const status = ref<SyncStatus>(first)
  const pendingCount = ref(waiting)
  const account = ref(first === 'none' ? null : { id: 'u1', phone: '0912345678' })
  const run = vi.fn(async () => {})
  const signIn = vi.fn(async (): Promise<EnterResult> => 'ok')
  const signOut = vi.fn(async () => {})
  fake.sync = { account, status, pendingCount, run, signIn, signOut }
  const store = await import('../../../../composition/shop')
  const AccountCard = (await import('./AccountCard.vue')).default
  const SignInView = (await import('../../signin/SignInView.vue')).default
  const Screen = defineComponent({ setup: () => () => h(store.view.value === 'signin' ? SignInView : AccountCard) })
  const wrapper = mount(Screen, { attachTo: document.body })
  const text = () => wrapper.text().replace(/\s+/g, ' ')
  const button = (name: string) => wrapper.findAll('button').find((b) => b.text() === name)
  const badge = () => wrapper.get('[role="status"]').text()
  const openForm = async () => {
    await button('Đăng nhập')?.trigger('click')
    await flushPromises()
  }
  const enter = async () => {
    await openForm()
    await wrapper.get('#account-phone').setValue('0912345678')
    await wrapper.get('#account-password').setValue('mat-khau-dai')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
  }
  return { store, wrapper, text, button, badge, openForm, enter, status, pendingCount, run, signIn }
}

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

const WITH_BOOK = ['synced', 'syncing', 'waiting', 'locked'] as const

describe('the "Lưu trữ ngay" button', () => {
  it.each(WITH_BOOK)('is not there with nothing waiting: %s', async (status) => {
    const { button } = await load(status, 0)
    expect(button('Lưu trữ ngay')).toBeUndefined()
  })
  it('comes with the first waiting change and goes with the last', async () => {
    const { button, pendingCount } = await load('waiting', 0)
    pendingCount.value = 1
    await flushPromises()
    expect(button('Lưu trữ ngay')).toBeDefined()
    pendingCount.value = 0
    await flushPromises()
    expect(button('Lưu trữ ngay')).toBeUndefined()
  })
  it.each([
    ['synced', 'ok', 'Đã lưu trữ.'],
    ['waiting', 'error', 'Chưa lưu trữ được. Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G rồi bấm lại.'],
  ] as const)('tells how it went: %s', async (after, kind, text) => {
    const { store, button, run, status } = await load('waiting', 2)
    run.mockImplementation(async () => {
      status.value = after
    })
    await button('Lưu trữ ngay')?.trigger('click')
    await flushPromises()
    expect(run).toHaveBeenCalledTimes(1)
    expect(store.toast.value).toMatchObject({ kind, text })
  })
})

describe('the state label', () => {
  it.each<[SyncStatus, number, string]>([
    ['synced', 0, 'Đã lưu trữ'],
    ['syncing', 1, 'Đang lưu trữ…'],
    ['waiting', 1, 'Còn 1 thay đổi chưa lưu trữ trên tài khoản'],
    ['waiting', 3, 'Còn 3 thay đổi chưa lưu trữ trên tài khoản'],
    ['locked', 3, 'Còn 3 thay đổi chưa lưu trữ trên tài khoản'],
    ['locked', 0, 'Tài khoản đang bị khoá'],
    ['waiting', 0, 'Chưa kết nối được tài khoản'],
  ])('with status %s and %i waiting reads "%s"', async (status, waiting, label) => {
    const { badge } = await load(status, waiting)
    expect(badge()).toBe(label)
  })
  it('sends a locked account to the administrator', async () => {
    const { text } = await load('locked', 3)
    expect(text()).toContain('Tài khoản này đang bị khoá. Hãy liên hệ người quản trị.')
  })
})

describe('what a locked account can still do', () => {
  const OTHER_DEVICE = 'Trên máy khác, đăng nhập bằng'

  it.each([0, 1, 3])('has no "Lưu trữ ngay" and no word about another device with %i waiting', async (waiting) => {
    const { button, text } = await load('locked', waiting)
    expect(button('Lưu trữ ngay')).toBeUndefined()
    expect(text()).not.toContain(OTHER_DEVICE)
    expect(button('Đăng xuất')).toBeDefined()
  })
  it.each(['synced', 'syncing', 'waiting'] as const)('an open account has both: %s', async (status) => {
    const { button, text } = await load(status, 0)
    expect(text()).toContain(OTHER_DEVICE)
    expect(button('Đăng xuất')).toBeDefined()
  })
})

describe('the sign-in form', () => {
  it('sends people without a password or an account to the administrator', async () => {
    const { text, openForm } = await load('none')
    await openForm()
    expect(text()).toContain('Quên mật khẩu hoặc chưa có tài khoản? Hãy liên hệ người quản trị.')
  })
  it('says the book is stored from now on once signed in', async () => {
    const { store, enter } = await load('none')
    await enter()
    expect(store.toast.value).toMatchObject({
      kind: 'ok',
      text: 'Đã đăng nhập. Từ nay sổ tự lưu trữ trên tài khoản.',
    })
  })
  it.each([
    ['locked', 'Tài khoản này đang bị khoá. Hãy liên hệ người quản trị.'],
    ['other', 'Nếu vẫn không được, hãy liên hệ người quản trị.'],
  ])('explains the problem %s', async (problem, line) => {
    const { wrapper, enter, signIn } = await load('none')
    signIn.mockRejectedValue(new fake.AuthError(problem))
    await enter()
    expect(wrapper.get('[role="alert"]').text()).toContain(line)
  })
})

describe('the old words', () => {
  it.each(['none', 'signed-out', 'syncing', 'synced', 'waiting', 'locked'] as const)('are gone: %s', async (status) => {
    const { text } = await load(status, 2)
    expect(
      text()
        .split(/[^\p{L}]+/u)
        .map((word) => word.toLowerCase()),
    ).not.toContain('cất')
    expect(text()).not.toContain('người cài')
  })
})

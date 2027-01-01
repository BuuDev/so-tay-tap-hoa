// @vitest-environment happy-dom
// The whole admin page: coming in, being signed out, and the administrator's own password.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAdmin } from '../../application/admin/shops'
import { AdminError, type AdminGateway } from '../../application/ports'
import type { Admin } from '../../composition/admin'
import type { ShopSummary } from '../../domain/account/shops'
import AdminApp from './AdminApp.vue'

const held = vi.hoisted(() => ({ admin: null as unknown }))
vi.mock('../../infrastructure/supabase/admin', () => ({ connectSupabaseAdmin: () => ({}) }))
vi.mock('../../composition/admin', async (actual) => {
  const real = await actual<typeof import('../../composition/admin')>()
  return {
    AdminError: real.AdminError,
    copyText: async () => true,
    newPassword: () => 'gao-nep-27',
    get admin() {
      return held.admin as Admin | null
    },
  }
})

enableAutoUnmount(afterEach)
beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

const ENDED = 'Đã hết thời gian đăng nhập. Hãy đăng nhập lại.'
const SHOP: ShopSummary = {
  id: 'abcdef12-3456-7890-abcd-ef1234567890',
  phone: '0912345678',
  mismatch: false,
  shopName: 'Cô Ba',
  createdAt: '2027-01-02T01:05:00Z',
  lastSignInAt: null,
  locked: false,
  entryCount: 1,
  lineCount: 1,
  noteBytes: 0,
  lastSyncedAt: null,
}

const open = async ({ signedIn = true, expired = false } = {}) => {
  let session = signedIn ? 'qt@example.com' : null
  const server = { expired }
  const check = () => {
    if (server.expired || session === null) throw new AdminError('signed-out')
  }
  const gateway = {
    current: vi.fn(async () => session),
    signIn: vi.fn(async (email: string) => {
      session = email
      server.expired = false
    }),
    signOut: vi.fn(async () => void (session = null)),
    listShops: vi.fn(async () => {
      check()
      return {
        shops: [{ ...SHOP }],
        limits: { lines: 30_000, noteBytes: 5_242_880 },
        usage: null,
        incomplete: false,
        statsFailed: false,
      }
    }),
    createShop: vi.fn(async (phone: string) => (check(), phone)),
    resetPassword: vi.fn(async () => check()),
    setLocked: vi.fn(async () => check()),
    changePhone: vi.fn(async (_id: string, phone: string) => (check(), phone)),
    deleteShop: vi.fn(async () => check()),
    changePassword: vi.fn(async () => (check(), 'ok' as const)),
  } satisfies AdminGateway
  held.admin = createAdmin(gateway)
  const wrapper = mount(AdminApp, { attachTo: document.body })
  await flushPromises()
  const press = async (name: string) => {
    const button = wrapper.findAll('button').find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  /** What can be done to a shop is behind the button in its row. */
  const pressForShop = async (name: string) => {
    await press('Thao tác')
    await press(name)
  }
  const submitDialog = async () => {
    await wrapper.get('dialog[open] form').trigger('submit')
    await flushPromises()
  }
  const isLogin = () => wrapper.find('#admin-email').exists()
  return { gateway, server, wrapper, press, pressForShop, submitDialog, isLogin }
}
type Page = Awaited<ReturnType<typeof open>>

const ACTIONS: [string, (page: Page) => Promise<void>][] = [
  ['loading the list again', ({ press }) => press('Làm mới')],
  [
    'creating an account',
    async ({ wrapper }) => {
      await wrapper.get('#new-phone').setValue('0987000111')
      await wrapper.get('#new-password').setValue('gao-nep-27')
      await wrapper.get('form').trigger('submit')
      await flushPromises()
    },
  ],
  ['locking', async ({ pressForShop, submitDialog }) => (await pressForShop('Khoá'), submitDialog())],
  [
    'setting a password',
    async ({ pressForShop, submitDialog }) => (await pressForShop('Đặt lại mật khẩu'), submitDialog()),
  ],
  [
    'changing a phone number',
    async ({ wrapper, pressForShop, submitDialog }) => {
      await pressForShop('Đổi số điện thoại')
      await wrapper.get('#change-phone').setValue('0987000111')
      await submitDialog()
    },
  ],
  [
    'erasing a shop',
    async ({ wrapper, pressForShop, submitDialog }) => {
      await pressForShop('Xoá tài khoản')
      await wrapper.get('#delete-confirmation').setValue('0912345678')
      await submitDialog()
    },
  ],
  [
    "changing the administrator's password",
    async ({ wrapper, press, submitDialog }) => {
      await press('Đổi mật khẩu quản trị')
      await wrapper.get('#admin-current').setValue('mat-khau-cu')
      await wrapper.get('#admin-next').setValue('mat-khau-moi')
      await submitDialog()
    },
  ],
]

describe('coming in', () => {
  it('shows the sign-in form, with nothing to explain, to somebody new', async () => {
    const { wrapper, isLogin } = await open({ signedIn: false })
    expect(isLogin()).toBe(true)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })
  it('goes from the sign-in form to the shops', async () => {
    const { wrapper, isLogin } = await open({ signedIn: false })
    await wrapper.get('#admin-email').setValue('qt@example.com')
    await wrapper.get('#admin-password').setValue('mat-khau-1')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(isLogin()).toBe(false)
    expect(wrapper.text()).toContain('Các cửa hàng (1)')
  })
  it('says the last visit has ended when it can no longer be picked up', async () => {
    const { wrapper, isLogin } = await open({ expired: true })
    expect(isLogin()).toBe(true)
    expect(wrapper.get('[role="alert"]').text()).toBe(ENDED)
  })
})

describe('a visit that ends in the middle', () => {
  it.each(ACTIONS)('%s goes back to the sign-in form, which says why', async (_name, act) => {
    const page = await open()
    expect(page.isLogin()).toBe(false)
    page.server.expired = true
    await act(page)
    expect(page.isLogin()).toBe(true)
    expect(page.wrapper.get('[role="alert"]').text()).toBe(ENDED)
    expect(page.wrapper.text()).not.toContain('0912345678')
    expect(page.wrapper.find('dialog[open]').exists()).toBe(false)
  })
  it('explains nothing when the administrator signs out', async () => {
    const { wrapper, press, isLogin } = await open()
    await press('Đăng xuất')
    expect(isLogin()).toBe(true)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })
})

describe("the administrator's own password", () => {
  it('is changed, said so, and the form is empty the next time', async () => {
    const page = await open()
    await ACTIONS.at(-1)?.[1](page)
    expect(page.gateway.changePassword).toHaveBeenCalledExactlyOnceWith('mat-khau-cu', 'mat-khau-moi')
    expect(page.wrapper.get('.base-notice.ok').text()).toBe('Đã đổi mật khẩu. Các máy khác phải đăng nhập lại.')
    expect(page.wrapper.html()).not.toContain('mat-khau')
    await page.press('Đổi mật khẩu quản trị')
    for (const id of ['admin-current', 'admin-next']) {
      expect(page.wrapper.get<HTMLInputElement>(`#${id}`).element.value).toBe('')
    }
  })
})

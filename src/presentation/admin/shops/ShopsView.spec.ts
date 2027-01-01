// @vitest-environment happy-dom
// The list of shops on the admin page, and handing over a new password.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAdmin } from '../../../application/admin/shops'
import type { AdminGateway } from '../../../application/ports'
import type { ShopList, ShopSummary } from '../../../domain/account/shops'
import ShopsView from './ShopsView.vue'

enableAutoUnmount(afterEach)

const copyText = vi.hoisted(() => vi.fn())
vi.mock('../../../infrastructure/browser/files', () => ({ copyText }))

const shop = (over: Partial<ShopSummary> = {}): ShopSummary => ({
  id: 'abcdef12-3456-7890-abcd-ef1234567890',
  phone: '0912345678',
  mismatch: false,
  shopName: 'Cô Ba',
  createdAt: '2027-01-02T01:05:00Z',
  lastSignInAt: '2027-03-05T13:30:00Z',
  locked: false,
  entryCount: 1250,
  lineCount: 1250,
  noteBytes: 0,
  lastSyncedAt: '2027-03-06T00:00:00Z',
  ...over,
})
const NO_PHONE = 'Không có số điện thoại (mã abcdef12)'

const load = async (shops: ShopSummary[], over: Partial<ShopList> = {}) => {
  const gateway = {
    current: vi.fn(async () => 'qt@example.com'),
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    listShops: vi.fn(async () => ({
      shops,
      limits: { lines: 30_000, noteBytes: 5_242_880 },
      usage: null,
      incomplete: false,
      statsFailed: false,
      ...over,
    })),
    createShop: vi.fn(async (phone: string) => phone.replace(/\s/g, '')),
    resetPassword: vi.fn(async () => {}),
    setLocked: vi.fn(async () => {}),
    changePhone: vi.fn(async (_id: string, phone: string) => phone),
    deleteShop: vi.fn(async () => {}),
    changePassword: vi.fn(async () => 'ok' as const),
  } satisfies AdminGateway
  const admin = createAdmin(gateway)
  await admin.start()
  const wrapper = mount(ShopsView, { props: { admin, whenSignedOut: () => {} }, attachTo: document.body })
  const dialog = () => wrapper.get<HTMLDialogElement>('dialog')
  const press = async (name: string, inside: 'page' | 'dialog' = 'page') => {
    const buttons = inside === 'dialog' ? dialog().findAll('button') : wrapper.findAll('button')
    const button = buttons.find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  /** What can be done to a shop is behind the button in its row. */
  const pressForShop = async (name: string) => {
    await press('Thao tác')
    await press(name, 'dialog')
  }
  const cells = () => wrapper.findAll('tbody td').map((td) => td.text().replace(/\s+/g, ' '))
  const create = async (phone: string, password: string) => {
    await wrapper.get('#new-phone').setValue(phone)
    await wrapper.get('#new-password').setValue(password)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
  }
  return { gateway, wrapper, dialog, press, pressForShop, cells, create }
}

beforeEach(() => {
  vi.stubEnv('TZ', 'Asia/Ho_Chi_Minh')
  copyText.mockReset().mockResolvedValue(true)
})
afterEach(() => vi.unstubAllEnvs())

describe('the list of shops', () => {
  it('shows moments as day/month/year hour:minute and counts with a dot', async () => {
    const { cells } = await load([shop()])
    expect(cells().slice(0, 7)).toEqual([
      '0912345678',
      'Cô Ba',
      'Đang dùng',
      '02/01/2027 08:05',
      '05/03/2027 20:30',
      '06/03/2027 07:00',
      '1.250',
    ])
  })
  it.each([
    [0, '0'],
    [999, '999'],
    [30_000, '30.000'],
  ])('shows a count of %i as %s', async (entryCount, shown) => {
    const { cells } = await load([shop({ entryCount })])
    expect(cells()[6]).toBe(shown)
  })
  it('names a shop without a phone number by its code', async () => {
    const { cells } = await load([shop({ phone: '' })])
    expect(cells()[0]).toBe(NO_PHONE)
  })
  it('says what it means when the number no longer fits the account', async () => {
    const sentence =
      'Tài khoản này không đăng nhập được bằng số điện thoại bên trên. Hãy bấm "Đổi số điện thoại" rồi gõ lại đúng số của cửa hàng.'
    const { wrapper, cells, dialog, press } = await load([shop({ mismatch: true })])
    expect(cells()[2]).toContain('Không khớp số điện thoại')
    expect(wrapper.get('table').text()).not.toContain('không đăng nhập được')
    await press('Thao tác')
    expect(dialog().text()).toContain(sentence)
  })
  it('calls them "cửa hàng"', async () => {
    const { wrapper } = await load([shop()])
    expect(wrapper.text()).toContain('Các cửa hàng (1)')
    expect(wrapper.findAll('th').map((th) => th.text())).toEqual([
      'Số điện thoại',
      'Tên cửa hàng',
      'Trạng thái',
      'Ngày tạo',
      'Đăng nhập gần nhất',
      'Lưu trữ gần nhất',
      'Số khoản',
      'Dung lượng đã dùng',
      'Thao tác',
    ])
    expect((await load([])).wrapper.text()).toContain('Chưa có cửa hàng nào.')
  })
})

describe('locking a shop without a phone number', () => {
  it.each([
    [false, 'Khoá', `Đã khoá tài khoản ${NO_PHONE.replace('K', 'k')}.`],
    [true, 'Mở khoá', `Đã mở khoá tài khoản ${NO_PHONE.replace('K', 'k')}.`],
  ])('reads as one sentence (locked before: %s)', async (locked, name, said) => {
    const { gateway, wrapper, press, pressForShop } = await load([shop({ phone: '', locked })])
    await pressForShop(name)
    if (!locked) await press('Khoá', 'dialog')
    expect(gateway.setLocked).toHaveBeenCalledWith(shop().id, !locked)
    expect(wrapper.get('.base-notice.ok').text()).toBe(said)
  })
})

describe('handing over a password', () => {
  it('shows a new account in the dialog, with "Sao chép" and "Xong"', async () => {
    const { dialog, press, create } = await load([])
    expect(dialog().element.open).toBe(false)
    await create('0912 345 678', 'gao-nep-27')
    expect(dialog().element.open).toBe(true)
    for (const part of ['Đã tạo tài khoản', '0912345678', 'gao-nep-27']) expect(dialog().text()).toContain(part)
    await press('Sao chép', 'dialog')
    expect(copyText).toHaveBeenCalledWith('Số điện thoại: 0912345678\nMật khẩu: gao-nep-27')
    expect(dialog().text()).toContain('Đã sao chép')
    await press('Xong', 'dialog')
    expect(dialog().element.open).toBe(false)
    expect(document.body.textContent).not.toContain('gao-nep-27')
  })
  it('shows a reset password in the dialog, the same one that was set', async () => {
    const { gateway, dialog, press, pressForShop } = await load([shop()])
    await pressForShop('Đặt lại mật khẩu')
    await dialog().get('#reset-password').setValue('nuoc-mam-88')
    expect(gateway.resetPassword).not.toHaveBeenCalled()
    await dialog().get('form').trigger('submit')
    await flushPromises()
    expect(gateway.resetPassword).toHaveBeenCalledWith(shop().id, 'nuoc-mam-88')
    expect(dialog().element.open).toBe(true)
    for (const part of ['Đã đặt lại mật khẩu', '0912345678', 'nuoc-mam-88']) {
      expect(dialog().text()).toContain(part)
    }
    await press('Xong', 'dialog')
    expect(dialog().element.open).toBe(false)
  })
  it('says so and keeps the password in view when copying is refused', async () => {
    copyText.mockResolvedValue(false)
    const { dialog, press, create } = await load([])
    await create('0912345678', 'gao-nep-27')
    await press('Sao chép', 'dialog')
    expect(dialog().text()).toContain('Không sao chép được. Hãy bôi đen rồi sao chép.')
    expect(dialog().text()).toContain('gao-nep-27')
  })
  it('shows and copies only the password when the account has no phone number', async () => {
    const { gateway, dialog, press, pressForShop } = await load([shop({ phone: '' })])
    await pressForShop('Đặt lại mật khẩu')
    await dialog().get('#reset-password').setValue('nuoc-mam-88')
    await dialog().get('form').trigger('submit')
    await flushPromises()
    expect(gateway.resetPassword).toHaveBeenCalledWith(shop().id, 'nuoc-mam-88')
    expect(dialog().text()).toContain('Đã đặt lại mật khẩu')
    expect(dialog().text()).toContain('nuoc-mam-88')
    expect(dialog().text().toLowerCase()).not.toContain('số điện thoại')
    await press('Sao chép', 'dialog')
    expect(copyText).toHaveBeenCalledExactlyOnceWith('Mật khẩu: nuoc-mam-88')
  })
})

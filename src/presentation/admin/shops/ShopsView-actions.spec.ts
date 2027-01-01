// @vitest-environment happy-dom
// The "Thao tác" button of each shop, and sorting without the headings of the table.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAdmin } from '../../../application/admin/shops'
import type { AdminGateway } from '../../../application/ports'
import type { ShopSummary } from '../../../domain/account/shops'
import ShopsView from './ShopsView.vue'

enableAutoUnmount(afterEach)

const shop = (id: string, over: Partial<ShopSummary> = {}): ShopSummary => ({
  id,
  phone: '0912345678',
  mismatch: false,
  shopName: 'Cô Ba',
  createdAt: '2026-01-01T00:00:00Z',
  lastSignInAt: null,
  locked: false,
  entryCount: 1,
  lineCount: 1,
  noteBytes: 0,
  lastSyncedAt: null,
  ...over,
})

// What a browser does and happy-dom does not: a closed dialog gives the focus back to what had it before,
// unless that is gone or disabled.
beforeEach(() => {
  const { showModal, close } = HTMLDialogElement.prototype
  let before: Element | null = null
  vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function (this: HTMLDialogElement) {
    before = document.activeElement
    showModal.call(this)
  })
  vi.spyOn(HTMLDialogElement.prototype, 'close').mockImplementation(function (this: HTMLDialogElement) {
    close.call(this)
    if (before instanceof HTMLElement && before.isConnected && !before.matches(':disabled')) before.focus()
  })
})
afterEach(() => vi.restoreAllMocks())

const load = async (first: ShopSummary[]) => {
  let shops = first
  const gateway = {
    current: vi.fn(async () => 'qt@example.com'),
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    listShops: vi.fn(async () => ({
      shops: structuredClone(shops),
      limits: { lines: 30_000, noteBytes: 5_242_880 },
      usage: null,
      incomplete: false,
      statsFailed: false,
    })),
    createShop: vi.fn(async (phone: string) => phone),
    resetPassword: vi.fn(async () => {}),
    setLocked: vi.fn(async (id: string, locked: boolean) => {
      shops = shops.map((s) => (s.id === id ? { ...s, locked } : s))
    }),
    changePhone: vi.fn(async (_id: string, phone: string) => phone),
    deleteShop: vi.fn(async () => {}),
    changePassword: vi.fn(async () => 'ok' as const),
  } satisfies AdminGateway
  const admin = createAdmin(gateway)
  await admin.start()
  const wrapper = mount(ShopsView, { props: { admin, whenSignedOut: () => {} }, attachTo: document.body })
  const opener = (row = 0) =>
    wrapper
      .findAll('tbody tr')
      [row]!.findAll('button')
      .find((b) => b.text() === 'Thao tác')!
  const open = async (row = 0) => {
    ;(opener(row).element as HTMLElement).focus()
    await opener(row).trigger('click')
    await flushPromises()
    return wrapper.get<HTMLDialogElement>('dialog')
  }
  const phones = () => wrapper.findAll('tbody tr').map((tr) => tr.get('td').text())
  return { gateway, wrapper, opener, open, phones }
}

const CHOICES = ['Đặt lại mật khẩu', 'Đổi số điện thoại', 'Khoá', 'Xoá tài khoản']

describe('the "Thao tác" button', () => {
  it('is the only button of a row, and says whose row it is', async () => {
    const { wrapper, opener } = await load([shop('a'), shop('b', { phone: '0355512345' })])
    for (const row of wrapper.findAll('tbody tr')) expect(row.findAll('button')).toHaveLength(1)
    expect(opener(0).attributes('aria-label')).toBe('Thao tác với tài khoản 0912345678')
    expect(opener(1).attributes('aria-label')).toBe('Thao tác với tài khoản 0355512345')
  })
  it('names an account without a phone number by its code', async () => {
    const { opener } = await load([shop('abcdef12-3456-7890-abcd-ef1234567890', { phone: '' })])
    expect(opener().attributes('aria-label')).toBe('Thao tác với tài khoản không có số điện thoại (mã abcdef12)')
  })
  it.each([
    [false, CHOICES],
    [true, CHOICES.map((name) => (name === 'Khoá' ? 'Mở khoá' : name))],
  ])('opens the four things to do, in order (locked: %s)', async (locked, choices) => {
    const { open } = await load([shop('a', { locked })])
    const dialog = await open()
    expect(dialog.element.open).toBe(true)
    expect(dialog.get('h2').text()).toBe('Thao tác')
    expect(dialog.text()).toContain('0912345678')
    const names = dialog.findAll('button').map((b) => b.text())
    expect(names.filter((name) => name !== '' && name !== 'Đóng')).toEqual(choices)
  })
  it('is about the shop of that row', async () => {
    const { open } = await load([shop('a'), shop('b', { phone: '0355512345' })])
    const text = (await open(1)).text()
    expect(text).toContain('0355512345')
    expect(text).not.toContain('0912345678')
  })
  it('gets the focus back when nothing was chosen', async () => {
    const { open, opener } = await load([shop('a'), shop('b', { phone: '0355512345' })])
    const dialog = await open(1)
    await dialog.trigger('cancel')
    await flushPromises()
    expect(dialog.element.open).toBe(false)
    expect(document.activeElement).toBe(opener(1).element)
  })
  it('unlocks at once, closes, and gives the focus back', async () => {
    const { gateway, open, opener, wrapper } = await load([shop('a', { locked: true })])
    const dialog = await open()
    await dialog
      .findAll('button')
      .find((b) => b.text() === 'Mở khoá')
      ?.trigger('click')
    await flushPromises()
    expect(gateway.setLocked).toHaveBeenCalledExactlyOnceWith('a', false)
    expect(dialog.element.open).toBe(false)
    expect(wrapper.get('tbody tr').text()).toContain('Đang dùng')
    expect(document.activeElement).toBe(opener().element)
  })
})

describe('a phone number that no longer fits the account', () => {
  const WHY = 'Tài khoản này không đăng nhập được bằng số điện thoại bên trên.'

  it('has a label in the table, and is explained before the things to do', async () => {
    const { wrapper, open } = await load([shop('a', { mismatch: true })])
    expect(wrapper.get('table').text()).toContain('Không khớp số điện thoại')
    expect(wrapper.get('table').text()).not.toContain(WHY)
    const text = (await open()).text()
    expect(text).toContain(WHY)
    expect(text.indexOf(WHY)).toBeLessThan(text.indexOf('Đặt lại mật khẩu'))
  })
  it('is not mentioned for any other account', async () => {
    const { open } = await load([shop('a')])
    expect((await open()).text()).not.toContain(WHY)
  })
})

describe('the state of an account', () => {
  it.each([
    [false, 'Đang dùng'],
    [true, 'Đang khoá'],
  ])('locked %s reads "%s"', async (locked, label) => {
    const { wrapper } = await load([shop('a', { locked })])
    expect(wrapper.findAll('tbody td')[2]?.text()).toBe(label)
  })
  it('is counted in one line', async () => {
    const { wrapper } = await load([shop('a'), shop('b', { locked: true })])
    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(wrapper.get('[role="status"].count').text()).toBe('Đang hiện 1 / 2 cửa hàng')
  })
})

describe('"Sắp xếp theo"', () => {
  const SHOPS = [
    shop('m', { phone: '0933333333', shopName: 'Minh', createdAt: '2026-02-01T00:00:00Z', entryCount: 900 }),
    shop('d', { phone: '0911111111', shopName: 'Đào', createdAt: '2026-01-01T00:00:00Z', entryCount: 1000 }),
    shop('a', { phone: '0922222222', shopName: 'An', createdAt: '2026-03-01T00:00:00Z', entryCount: 20 }),
  ]
  const COLUMNS = ['Số điện thoại', 'Tên cửa hàng', 'Ngày tạo', 'Đăng nhập gần nhất', 'Lưu trữ gần nhất', 'Số khoản']
  const page = async () => {
    const shown = await load(SHOPS)
    const { wrapper } = shown
    const select = wrapper.findAll('select').find((s) => s.element.labels[0]?.textContent?.trim() === 'Sắp xếp theo')!
    const pick = async (name: string) => {
      const option = select.findAll('option').find((o) => o.text() === name)
      if (!option) throw new Error(`No option "${name}"`)
      await select.setValue(option.element.value)
    }
    const turn = () =>
      wrapper.findAll('button').find((b) => b.attributes('aria-label')?.startsWith('Đổi chiều sắp xếp'))
    const heading = (name: string) => wrapper.findAll('th').find((th) => th.text() === name)!
    const state = (name: string) => [heading(name).attributes('aria-sort'), ...shown.phones()]
    return { ...shown, select, pick, turn, heading, state }
  }

  it('offers the columns that can be sorted by', async () => {
    const { select } = await page()
    expect(select.findAll('option').map((o) => o.text())).toEqual(['Thứ tự ban đầu', ...COLUMNS])
  })
  it.each(COLUMNS)('by %s, and turned round, does the same as pressing the heading', async (name) => {
    const byHeading = await page()
    await byHeading.heading(name).get('button').trigger('click')
    const first = byHeading.state(name)
    await byHeading.heading(name).get('button').trigger('click')
    const second = byHeading.state(name)
    expect(first[0]).not.toBe(second[0])

    const byList = await page()
    await byList.pick(name)
    expect(byList.state(name)).toEqual(first)
    await byList.turn()?.trigger('click')
    expect(byList.state(name)).toEqual(second)
    await byList.turn()?.trigger('click')
    expect(byList.state(name)).toEqual(first)
  })
  it('follows a heading that was pressed', async () => {
    const { select, heading } = await page()
    await heading('Ngày tạo').get('button').trigger('click')
    expect(select.element.selectedOptions[0]?.textContent?.trim()).toBe('Ngày tạo')
  })
  it('goes back to the order given, with nothing to turn round', async () => {
    const { pick, turn, phones } = await page()
    expect(turn()).toBeUndefined()
    await pick('Số điện thoại')
    expect(turn()).toBeDefined()
    await pick('Thứ tự ban đầu')
    expect(phones()).toEqual(SHOPS.map((s) => s.phone))
    expect(turn()).toBeUndefined()
  })
})

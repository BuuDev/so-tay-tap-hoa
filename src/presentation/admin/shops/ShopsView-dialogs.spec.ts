// @vitest-environment happy-dom
// Changing a shop's phone number, erasing it, and how the dialogs behave.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAdmin } from '../../../application/admin/shops'
import { AdminError, type AdminGateway } from '../../../application/ports'
import type { ShopSummary } from '../../../domain/account/shops'
import ShopsView from './ShopsView.vue'

enableAutoUnmount(afterEach)

const shop = (over: Partial<ShopSummary> = {}): ShopSummary => ({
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
  ...over,
})
const OTHER = shop({ id: '99999999-0000-0000-0000-000000000000', phone: '0355512345', shopName: 'Chú Tư' })
const NO_PHONE = shop({ phone: '' })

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
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

const load = async (first: ShopSummary[] = [shop(), OTHER]) => {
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
    resetPassword: vi.fn(async (_id: string, _password: string) => {}),
    setLocked: vi.fn(async (id: string, locked: boolean) => {
      shops = shops.map((s) => (s.id === id ? { ...s, locked } : s))
    }),
    changePhone: vi.fn(async (id: string, typed: string) => {
      const phone = typed.replace(/\D/g, '')
      shops = shops.map((s) => (s.id === id ? { ...s, phone } : s))
      return phone
    }),
    deleteShop: vi.fn(async (id: string, _confirmation: string) => {
      shops = shops.filter((s) => s.id !== id)
    }),
    changePassword: vi.fn(async () => 'ok' as const),
  } satisfies AdminGateway
  const admin = createAdmin(gateway)
  await admin.start()
  const wrapper = mount(ShopsView, { props: { admin, whenSignedOut: () => {} }, attachTo: document.body })
  const dialog = () => wrapper.get<HTMLDialogElement>('dialog')
  const isOpen = () => dialog().element.open
  /** The one button in the row of a shop, behind which everything that can be done to it is. */
  const opener = (row = 0) => {
    const button = wrapper
      .findAll('tbody tr')
      [row]?.findAll('button')
      .find((b) => b.text() === 'Thao tác')
    if (!button) throw new Error(`No button "Thao tác" in row ${row}`)
    return button
  }
  /** Presses it, which also puts the focus on it. */
  const openActions = async (row = 0) => {
    const button = opener(row)
    ;(button.element as HTMLElement).focus()
    await button.trigger('click')
    await flushPromises()
  }
  const inDialog = (name: string) => {
    const button = dialog()
      .findAll('button')
      .find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}" in the dialog`)
    return button
  }
  /** Goes to one of the things that can be done to a shop. */
  const ask = async (name: string, row = 0) => {
    await openActions(row)
    await inDialog(name).trigger('click')
    await flushPromises()
  }
  const submit = async () => {
    await dialog().get('form').trigger('submit')
    await flushPromises()
  }
  const errorAt = (id: string) => {
    const error = dialog().find(`#${id}-error`)
    return error.exists() ? error.text() : null
  }
  /** How many times the dialog says it: at the box only, not for the form as a whole as well. */
  const timesSaid = (sentence: string) => dialog().text().split(sentence).length - 1
  const phones = () => wrapper.findAll('tbody tr').map((tr) => tr.get('td').text())
  return { gateway, wrapper, dialog, isOpen, opener, openActions, ask, inDialog, submit, errorAt, timesSaid, phones }
}
const isDisabled = (button: { element: Element }) => (button.element as HTMLButtonElement).disabled

describe("changing a shop's phone number", () => {
  const open = async () => {
    const page = await load()
    await page.ask('Đổi số điện thoại')
    return { ...page, type: (phone: string) => page.dialog().get('#change-phone').setValue(phone) }
  }

  it('says which shop, what changes, and that a signed-in phone stays signed in', async () => {
    const { dialog } = await open()
    expect(dialog().get('h2').text()).toBe('Đổi số điện thoại')
    expect(dialog().text()).toContain('0912345678')
    expect(dialog().get('label[for="change-phone"]').text()).toBe('Số điện thoại mới')
    expect(dialog().text()).toContain(
      'Từ nay cửa hàng đăng nhập bằng số mới. Mật khẩu và sổ giữ nguyên. Máy đang đăng nhập vẫn vào được; nên đặt lại mật khẩu ngay sau đó.',
    )
  })
  it.each(['', '091234567', '09123456789', 'abc'])(
    'says %j is no phone number at the box, and sends nothing',
    async (typed) => {
      const { gateway, dialog, type, submit, errorAt, timesSaid, isOpen } = await open()
      await type(typed)
      await submit()
      expect(errorAt('change-phone')).toBe('Số điện thoại cần đủ 10 số, bắt đầu bằng số 0.')
      expect(timesSaid('Số điện thoại cần đủ 10 số')).toBe(1)
      expect(dialog().get('#change-phone').attributes('aria-invalid')).toBe('true')
      expect(gateway.changePhone).not.toHaveBeenCalled()
      expect(isOpen()).toBe(true)
    },
  )
  it.each([
    ['taken', 'Số điện thoại này đã có tài khoản.'],
    ['same-phone', 'Số mới trùng với số đang dùng.'],
  ] as const)('says %s from the server at the box', async (code, sentence) => {
    const { gateway, type, submit, errorAt, timesSaid, isOpen, phones } = await open()
    gateway.changePhone.mockRejectedValueOnce(new AdminError(code))
    await type('0987000111')
    await submit()
    expect(errorAt('change-phone')).toBe(sentence)
    expect(timesSaid(sentence)).toBe(1)
    expect(isOpen()).toBe(true)
    expect(phones()).toEqual(['0912345678', '0355512345'])
  })
  it('says the new number, and goes on to a new password for that very shop', async () => {
    const page = await load()
    await page.ask('Đổi số điện thoại', 1)
    await page.dialog().get('#change-phone').setValue('0987 000 111')
    await page.submit()
    expect(page.gateway.changePhone).toHaveBeenCalledExactlyOnceWith(OTHER.id, '0987 000 111')
    expect(page.dialog().text()).toContain('Đã đổi sang số 0987000111. Nên đặt lại mật khẩu ngay.')
    expect(page.phones()).toEqual(['0912345678', '0987000111'])
    await page.inDialog('Đặt lại mật khẩu').trigger('click')
    await flushPromises()
    expect(page.isOpen()).toBe(true)
    expect(page.dialog().text()).toContain('0987000111')
    await page.dialog().get('#reset-password').setValue('nuoc-mam-88')
    await page.submit()
    expect(page.gateway.resetPassword).toHaveBeenCalledExactlyOnceWith(OTHER.id, 'nuoc-mam-88')
    expect(page.dialog().text()).toContain('nuoc-mam-88')
  })
})

describe('erasing a shop', () => {
  const open = async (first?: ShopSummary[]) => {
    const page = await load(first)
    await page.ask('Xoá tài khoản')
    return { ...page, type: (text: string) => page.dialog().get('#delete-confirmation').setValue(text) }
  }

  it('says the book on the account is gone for good', async () => {
    const { dialog, inDialog } = await open()
    expect(dialog().get('h2').text()).toBe('Xoá hẳn tài khoản này?')
    expect(dialog().text()).toContain(
      'Sổ trên tài khoản sẽ mất hẳn, không lấy lại được. Máy của cửa hàng vẫn còn bản sổ trên máy đó.',
    )
    expect(dialog().get('label[for="delete-confirmation"]').text()).toBe('Gõ lại số điện thoại 0912345678 để xác nhận')
    expect(isDisabled(inDialog('Xoá hẳn'))).toBe(true)
  })
  it.each([
    '0912345678',
    '0912 345 678',
    '0912.345.678',
    '0912-345-678',
    '+84 912 345 678',
    '84912345678',
    ' 0912345678 ',
  ])('goes ahead for %j, and the shop leaves the list', async (typed) => {
    const { gateway, wrapper, type, inDialog, submit, isOpen, phones } = await open()
    await type(typed)
    expect(isDisabled(inDialog('Xoá hẳn'))).toBe(false)
    await submit()
    expect(gateway.deleteShop).toHaveBeenCalledExactlyOnceWith(shop().id, typed)
    expect(isOpen()).toBe(false)
    expect(phones()).toEqual(['0355512345'])
    expect(wrapper.text()).toContain('Đã xoá tài khoản 0912345678.')
  })
  it.each(['', '091234567', '09123456789', '0355512345', 'abcdef12', 'Cô Ba'])(
    'does nothing for %j, not even with Enter',
    async (typed) => {
      const { gateway, type, inDialog, submit, isOpen, phones } = await open()
      await type(typed)
      expect(isDisabled(inDialog('Xoá hẳn'))).toBe(true)
      await submit()
      expect(gateway.deleteShop).not.toHaveBeenCalled()
      expect(isOpen()).toBe(true)
      expect(phones()).toHaveLength(2)
    },
  )
  it('asks for the code of an account without a phone number', async () => {
    const { gateway, dialog, type, inDialog, submit, wrapper } = await open([NO_PHONE, OTHER])
    const label = dialog().get('label[for="delete-confirmation"]').text()
    expect(label).toBe('Gõ lại 8 ký tự abcdef12 để xác nhận')
    for (const wrong of ['0912345678', 'abcdef1', 'abcdef123']) {
      await type(wrong)
      expect(isDisabled(inDialog('Xoá hẳn'))).toBe(true)
    }
    await type('abcdef12')
    expect(isDisabled(inDialog('Xoá hẳn'))).toBe(false)
    await submit()
    expect(gateway.deleteShop).toHaveBeenCalledExactlyOnceWith(NO_PHONE.id, 'abcdef12')
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
  })
  it.each([
    ['a phone number', shop(), '0912345678', 'Chưa gõ đúng số điện thoại của tài khoản này.'],
    ['no phone number', NO_PHONE, 'abcdef12', 'Chưa gõ đúng 8 ký tự của mã tài khoản này.'],
  ])('says a mismatch found by the server at the box, for an account with %s', async (_kind, one, typed, sentence) => {
    const { gateway, type, submit, errorAt, timesSaid, isOpen, wrapper } = await open([one, OTHER])
    gateway.deleteShop.mockRejectedValueOnce(new AdminError('phone-mismatch'))
    await type(typed)
    await submit()
    expect(errorAt('delete-confirmation')).toBe(sentence)
    expect(timesSaid(sentence)).toBe(1)
    expect(isOpen()).toBe(true)
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
  })
})

const DIALOGS = ['Đổi số điện thoại', 'Đặt lại mật khẩu', 'Khoá', 'Xoá tài khoản']

describe('every dialog of a shop', () => {
  it.each([
    ['Đổi số điện thoại', 'change-phone'],
    ['Đặt lại mật khẩu', 'reset-password'],
    ['Xoá tài khoản', 'delete-confirmation'],
  ])('%s starts in its first box', async (name, id) => {
    const { ask } = await load()
    await ask(name)
    expect(document.activeElement?.id).toBe(id)
  })
  it('locking starts on "Không", not on the button that locks', async () => {
    const { ask } = await load()
    await ask('Khoá')
    expect(document.activeElement?.textContent?.trim()).toBe('Không')
  })
  it.each(DIALOGS.flatMap((name) => ['Esc', 'Không', 'Đóng'].map((way) => [name, way] as const)))(
    '%s closes with %s, does nothing, and gives the focus back to "Thao tác" of that shop',
    async (name, way) => {
      const { gateway, dialog, isOpen, ask, opener, inDialog } = await load()
      await ask(name, 1)
      expect(isOpen()).toBe(true)
      if (way === 'Esc') await dialog().trigger('cancel')
      else await inDialog(way).trigger('click')
      await flushPromises()
      expect(isOpen()).toBe(false)
      expect(document.activeElement).toBe(opener(1).element)
      for (const action of ['changePhone', 'resetPassword', 'setLocked', 'deleteShop'] as const) {
        expect(gateway[action]).not.toHaveBeenCalled()
      }
    },
  )
  it('gives the focus back once a shop has been locked', async () => {
    const { ask, submit, isOpen, opener } = await load()
    await ask('Khoá')
    await submit()
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(opener().element)
  })
  it.each([
    ['Đổi số điện thoại', 'changePhone', 'change-phone', '0987000111'],
    ['Đặt lại mật khẩu', 'resetPassword', 'reset-password', 'nuoc-mam-88'],
    ['Khoá', 'setLocked', null, ''],
    ['Xoá tài khoản', 'deleteShop', 'delete-confirmation', '0912345678'],
  ] as const)('%s is sent once, its button blocked until the answer', async (name, action, box, typed) => {
    const { gateway, dialog, ask, submit, opener } = await load()
    gateway[action].mockReturnValue(new Promise<never>(() => {}))
    await ask(name)
    if (box) await dialog().get(`#${box}`).setValue(typed)
    await submit()
    expect(isDisabled(dialog().get('button[type="submit"]'))).toBe(true)
    expect(isDisabled(opener(1))).toBe(true)
    await submit()
    expect(gateway[action]).toHaveBeenCalledTimes(1)
  })
  it.each(DIALOGS)('%s calls the place "cửa hàng" and never says "tiệm" or "cất"', async (name) => {
    const { dialog, ask } = await load()
    await ask(name)
    expect(dialog().text()).toContain('cửa hàng')
    expect(dialog().text().normalize('NFC')).not.toMatch(/tiệm|cất/i)
  })
})

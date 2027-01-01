// What is refused before the server is asked at all.
import { describe, expect, it, vi } from 'vitest'
import type { AdminGateway } from '../ports'
import { AdminVisit } from './AdminVisit'
import { ChangeShopPhone } from './ChangeShopPhone'
import { CreateShop } from './CreateShop'
import { ResetPassword } from './ResetPassword'

const PHONE = '0912345678'
const PASSWORD = 'gao-nep-27'

const setup = () => {
  const gateway = {
    current: vi.fn(async () => 'qt@example.com'),
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    listShops: vi.fn(async () => ({
      shops: [],
      limits: { lines: 30_000, noteBytes: 5_242_880 },
      usage: null,
      incomplete: false,
      statsFailed: false,
    })),
    createShop: vi.fn(async (_phone: string, _password: string) => PHONE),
    resetPassword: vi.fn(async (_id: string, _password: string) => {}),
    setLocked: vi.fn(async () => {}),
    changePhone: vi.fn(async (_id: string, _phone: string) => PHONE),
    deleteShop: vi.fn(async () => {}),
    changePassword: vi.fn(async () => 'ok' as const),
  } satisfies AdminGateway
  const visit = new AdminVisit(gateway)
  const untouched = () => {
    for (const method of Object.values(gateway)) expect(method).not.toHaveBeenCalled()
  }
  return {
    gateway,
    untouched,
    createShop: new CreateShop(gateway, visit),
    changePhone: new ChangeShopPhone(gateway, visit),
    resetPassword: new ResetPassword(gateway, visit),
  }
}

const BAD_PHONES = ['', '   ', '091234567', '09123456789', '9123456780', '091234567a', '+85912345678']
const BAD_PASSWORDS = ['', 'abc1234']

describe('CreateShop', () => {
  it.each(BAD_PHONES)('refuses the phone number %j without asking the server', async (phone) => {
    const { createShop, untouched } = setup()
    await expect(createShop.execute(phone, PASSWORD)).rejects.toMatchObject({ problem: 'bad-phone' })
    untouched()
  })
  it.each(BAD_PASSWORDS)('refuses the password %j without asking the server', async (password) => {
    const { createShop, untouched } = setup()
    await expect(createShop.execute(PHONE, password)).rejects.toMatchObject({ problem: 'bad-password' })
    untouched()
  })
  it('asks the server when both are right, 8 characters being enough', async () => {
    const { createShop, gateway } = setup()
    await expect(createShop.execute('+84 912 345 678', 'abcd-123')).resolves.toBe(PHONE)
    expect(gateway.createShop).toHaveBeenCalledExactlyOnceWith('+84 912 345 678', 'abcd-123')
  })
})

describe('ChangeShopPhone', () => {
  it.each(BAD_PHONES)('refuses %j without asking the server', async (phone) => {
    const { changePhone, untouched } = setup()
    await expect(changePhone.execute('shop-1', phone)).rejects.toMatchObject({ problem: 'bad-phone' })
    untouched()
  })
  it.each(['0912345678', '0912.345.678', '+84 912 345 678'])('asks the server for %j', async (phone) => {
    const { changePhone, gateway } = setup()
    await expect(changePhone.execute('shop-1', phone)).resolves.toBe(PHONE)
    expect(gateway.changePhone).toHaveBeenCalledExactlyOnceWith('shop-1', phone)
  })
})

describe('ResetPassword', () => {
  it.each(BAD_PASSWORDS)('refuses %j without asking the server', async (password) => {
    const { resetPassword, untouched } = setup()
    await expect(resetPassword.execute('shop-1', password)).rejects.toMatchObject({ problem: 'bad-password' })
    untouched()
  })
  it('asks the server for a password of exactly 8 characters', async () => {
    const { resetPassword, gateway } = setup()
    await resetPassword.execute('shop-1', 'abcd-123')
    expect(gateway.resetPassword).toHaveBeenCalledExactlyOnceWith('shop-1', 'abcd-123')
  })
})

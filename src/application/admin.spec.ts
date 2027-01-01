// The admin page's state against a server kept in memory.
import { describe, expect, it, vi } from 'vitest'
import { ADMIN_REFUSALS, type ShopSummary } from '../domain/account/shops'
import { createAdmin } from './admin'
import { AdminError, type AdminGateway } from './ports'

const ADMIN = 'quantri@example.com'
const SOMEBODY = 'nguoi-la@example.com'
const PASSWORD = 'mat-khau-1'

const shop = (over: Partial<ShopSummary> = {}): ShopSummary => ({
  id: 'shop-1',
  phone: '0912345678',
  mismatch: false,
  shopName: 'Cô Ba',
  createdAt: '2026-01-01T00:00:00.000Z',
  lastSignInAt: null,
  locked: false,
  entryCount: 3,
  lastSyncedAt: null,
  ...over,
})

const setup = () => {
  let session: string | null = null
  let list = [shop()]
  const server = {
    refuseNext: null as AdminError | null,
    listDown: false,
    incomplete: false,
    statsFailed: false,
    expire: () => void (session = null),
  }
  const check = () => {
    if (!session) throw new AdminError('signed-out')
    if (session !== ADMIN) throw new AdminError('not-admin')
    const refusal = server.refuseNext
    server.refuseNext = null
    if (refusal) throw refusal
  }
  const gateway = {
    current: vi.fn(async () => session),
    signIn: vi.fn(async (email: string, password: string) => {
      if (password !== PASSWORD) throw new AdminError('wrong')
      session = email
    }),
    signOut: vi.fn(async () => {
      session = null
    }),
    listShops: vi.fn(async () => {
      check()
      if (server.listDown) throw new AdminError('network')
      return { shops: structuredClone(list), incomplete: server.incomplete, statsFailed: server.statsFailed }
    }),
    createShop: vi.fn(async (phone: string, _password: string) => {
      check()
      list = [...list, shop({ id: 'shop-2', phone, shopName: '', entryCount: 0 })]
      return phone
    }),
    resetPassword: vi.fn(async (_id: string, _password: string) => {
      check()
    }),
    setLocked: vi.fn(async (id: string, locked: boolean) => {
      check()
      list = list.map((s) => (s.id === id ? { ...s, locked } : s))
    }),
  } satisfies AdminGateway
  return { server, gateway, admin: createAdmin(gateway) }
}

const signedIn = async () => {
  const all = setup()
  await all.admin.signIn(ADMIN, PASSWORD)
  return all
}
type Admin = ReturnType<typeof createAdmin>
const ACTIONS: [string, (admin: Admin) => Promise<unknown>][] = [
  ['createShop', (admin) => admin.createShop('0987000111', PASSWORD)],
  ['resetPassword', (admin) => admin.resetPassword('shop-1', PASSWORD)],
  ['setLocked', (admin) => admin.setLocked('shop-1', true)],
]

describe('signing in to the admin page', () => {
  it('AC-1 shows an administrator the shops', async () => {
    const { admin, gateway } = await signedIn()
    expect(admin.email.value).toBe(ADMIN)
    expect(admin.shops.value).toEqual([shop()])
    expect(gateway.signOut).not.toHaveBeenCalled()
  })
  it('AC-1 signs somebody who is not an administrator out again', async () => {
    const { admin, gateway } = setup()
    await expect(admin.signIn(SOMEBODY, PASSWORD)).rejects.toMatchObject({ problem: 'not-admin' })
    expect(gateway.signOut).toHaveBeenCalled()
    await expect(gateway.current()).resolves.toBeNull()
    expect(admin.email.value).toBeNull()
    expect(admin.shops.value).toEqual([])
  })
  it.each([['refresh', (admin: Admin) => admin.refresh()] as const, ...ACTIONS])(
    'AC-1 goes back to signed out when %s finds the visit has expired',
    async (_name, act) => {
      const { admin, server } = await signedIn()
      server.expire()
      await act(admin).catch(() => {})
      expect(admin.email.value).toBeNull()
      expect(admin.shops.value).toEqual([])
    },
  )
})

describe('the list after a change', () => {
  it('AC-2 has the new shop after createShop', async () => {
    const { admin } = await signedIn()
    await admin.createShop('0987000111', PASSWORD)
    expect(admin.shops.value.map((s) => s.phone)).toEqual(['0912345678', '0987000111'])
  })
  it('AC-3 still has every shop after resetPassword', async () => {
    const { admin } = await signedIn()
    await admin.resetPassword('shop-1', PASSWORD)
    expect(admin.shops.value).toEqual([shop()])
  })
  it('AC-4 shows a shop locked, then unlocked, after setLocked', async () => {
    const { admin } = await signedIn()
    await admin.setLocked('shop-1', true)
    expect(admin.shops.value).toEqual([shop({ locked: true })])
    await admin.setLocked('shop-1', false)
    expect(admin.shops.value).toEqual([shop({ locked: false })])
  })
})

describe('loading the list again after a change', () => {
  it.each(ACTIONS)('N6 loads the list again after %s', async (_name, act) => {
    const { admin, gateway } = await signedIn()
    gateway.listShops.mockClear()
    await act(admin)
    expect(gateway.listShops).toHaveBeenCalled()
    expect(admin.reloadProblem.value).toBeNull()
  })
  it.each(ACTIONS)('N6 %s does not fail when only the reload does', async (_name, act) => {
    const { admin, server } = await signedIn()
    server.listDown = true
    await act(admin)
    expect(admin.reloadProblem.value).not.toBeNull()
  })
  it('N6 createShop still gives the phone number when only the reload fails', async () => {
    const { admin, server } = await signedIn()
    server.listDown = true
    await expect(admin.createShop('0987000111', PASSWORD)).resolves.toBe('0987000111')
  })
  it.each([['refresh', (admin: Admin) => admin.refresh()] as const, ...ACTIONS])(
    'N6 forgets the reload problem once %s loads the list',
    async (_name, act) => {
      const { admin, server } = await signedIn()
      server.listDown = true
      await admin.setLocked('shop-1', true)
      expect(admin.reloadProblem.value).not.toBeNull()
      server.listDown = false
      await act(admin)
      expect(admin.reloadProblem.value).toBeNull()
      expect(admin.shops.value[0]?.locked).toBe(true)
    },
  )
  it('N6 says whether the statistics were missing from the latest list', async () => {
    const { admin, server } = await signedIn()
    expect(admin.statsFailed.value).toBe(false)
    server.statsFailed = true
    await admin.refresh()
    expect(admin.statsFailed.value).toBe(true)
    server.statsFailed = false
    await admin.setLocked('shop-1', true)
    expect(admin.statsFailed.value).toBe(false)
  })
})

describe('a list with shops missing', () => {
  it('P2 is not incomplete before anything is loaded', () => {
    expect(setup().admin.incomplete.value).toBe(false)
  })
  it('P2 follows the latest list', async () => {
    const { admin, server } = setup()
    server.incomplete = true
    await admin.signIn(ADMIN, PASSWORD)
    expect(admin.incomplete.value).toBe(true)
    server.incomplete = false
    await admin.refresh()
    expect(admin.incomplete.value).toBe(false)
    server.incomplete = true
    await admin.setLocked('shop-1', true)
    expect(admin.incomplete.value).toBe(true)
  })
  it('P2 is not incomplete after signing out', async () => {
    const { admin, server } = setup()
    server.incomplete = true
    await admin.signIn(ADMIN, PASSWORD)
    expect(admin.incomplete.value).toBe(true)
    await admin.signOut()
    expect(admin.incomplete.value).toBe(false)
  })
})

describe('a refused change', () => {
  // Being refused as a person ends the visit instead; that is checked above.
  const refusals = ADMIN_REFUSALS.filter((code) => code !== 'signed-out' && code !== 'not-admin')
  it.each(ACTIONS.flatMap(([name, act]) => refusals.map((code) => [name, code, act] as const)))(
    'AC-2..AC-4 %s refused with %s leaves the list and tells the caller why',
    async (_name, code, act) => {
      const { admin, server } = await signedIn()
      server.refuseNext = new AdminError(code)
      await expect(act(admin)).rejects.toMatchObject({ problem: code })
      expect(admin.shops.value).toEqual([shop()])
      expect(admin.email.value).toBe(ADMIN)
    },
  )
})

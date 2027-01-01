// The admin commands against accounts kept in memory. No network.
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ACCOUNT_EMAIL_DOMAIN } from '../../../src/domain/account/account'
import { ADMIN_REFUSALS, type ShopList, type ShopSummary } from '../../../src/domain/account/shops'
import { handleAdmin, SHOP_LIMITS, type AdminDeps, type AuthUser, type Reply, type ShopStats } from './core'

const NOW = Date.UTC(2026, 5, 1)
// Ids are UUIDs, as the auth service gives them.
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const ADMIN = uuid(1)
const SHOP = uuid(2)
const LOCKED_SHOP = uuid(3)
const OTHER = uuid(4)
const PHONE = '0912345678'
const NEW_PHONE = '0987000111'
const GOOD = 'tiemtaphoa2027'

const user = (over: Partial<AuthUser>): AuthUser => ({
  id: 'x',
  email: 'x@example.com',
  phone: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  lastSignInAt: null,
  bannedUntil: null,
  ...over,
})
const shopEmail = (phone: string) => `${phone}@${ACCOUNT_EMAIL_DOMAIN}`

const world = () => {
  const users: AuthUser[] = [
    user({ id: ADMIN, email: 'quantri@example.com' }),
    user({ id: SHOP, email: shopEmail(PHONE), lastSignInAt: '2026-05-01T00:00:00.000Z' }),
    user({ id: LOCKED_SHOP, email: shopEmail('0900000002'), bannedUntil: '2126-01-01T00:00:00.000Z' }),
    user({ id: OTHER, email: 'nguoi-la@example.com' }),
  ]
  const passwords = new Map(users.map((u) => [u.id, 'mat-khau-cu']))
  const stats: ShopStats[] = [
    {
      shopId: SHOP,
      shopName: 'Tạp hoá Cô Ba',
      entryCount: 12,
      lineCount: 15,
      noteBytes: 340,
      lastSyncedAt: '2026-05-02T00:00:00.000Z',
    },
  ]
  const deps = {
    isAdmin: vi.fn(async (id: string) => id === ADMIN),
    adminIds: vi.fn(async () => [ADMIN]),
    listUsers: vi.fn(async (page: number) => (page === 1 ? structuredClone(users) : [])),
    findUser: vi.fn(async (id: string) => structuredClone(users.find((u) => u.id === id) ?? null)),
    createUser: vi.fn(async (phone: string, password: string) => {
      if (users.some((u) => u.email === shopEmail(phone))) return 'taken' as const
      const id = uuid(100 + users.length)
      users.push(user({ id, email: shopEmail(phone), phone }))
      passwords.set(id, password)
      return { id }
    }),
    setPassword: vi.fn(async (id: string, password: string) => {
      passwords.set(id, password)
      return 'ok' as const
    }),
    setLocked: vi.fn(async (id: string, locked: boolean) => {
      users.find((u) => u.id === id)!.bannedUntil = locked ? '2126-01-01T00:00:00.000Z' : null
    }),
    setPhone: vi.fn(async (id: string, phone: string): Promise<'ok' | 'taken'> => {
      Object.assign(
        users.find((u) => u.id === id)!,
        { email: shopEmail(phone), phone },
      )
      return 'ok'
    }),
    deleteUser: vi.fn(async (id: string) => {
      users.splice(
        users.findIndex((u) => u.id === id),
        1,
      )
    }),
    databaseBytes: vi.fn(async () => 12_345_678),
    stats: vi.fn(async () => structuredClone(stats)),
    now: () => NOW,
  } satisfies AdminDeps
  const data = () => structuredClone({ users, passwords: [...passwords] })
  return { deps, data, passwords, users }
}

let w: ReturnType<typeof world>
let before: ReturnType<ReturnType<typeof world>['data']>
beforeEach(() => {
  w = world()
  before = w.data()
})
afterEach(() => vi.restoreAllMocks())

const run = (command: unknown, caller: string | null = ADMIN) => handleAdmin(w.deps, caller, command)
const errorOf = (reply: Reply) => ('error' in reply.body ? reply.body.error : null)
const expectOk = (reply: Reply) => {
  expect(errorOf(reply)).toBeNull()
  expect(reply.status).toBeGreaterThanOrEqual(200)
  expect(reply.status).toBeLessThan(300)
}
const expectNothingChanged = () => expect(w.data()).toEqual(before)
const listing = async (): Promise<ShopList> => {
  const reply = await run({ action: 'list' })
  expectOk(reply)
  if (!('shops' in reply.body)) throw new Error('no list in the reply')
  return reply.body
}
const shops = async (): Promise<ShopSummary[]> => (await listing()).shops
const shopOf = async (id: string) => (await shops()).find((shop) => shop.id === id)

const COMMANDS = [
  { action: 'list' },
  { action: 'create', phone: NEW_PHONE, password: GOOD },
  { action: 'resetPassword', id: SHOP, password: GOOD },
  { action: 'lock', id: SHOP },
  { action: 'unlock', id: LOCKED_SHOP },
  { action: 'changePhone', id: SHOP, phone: NEW_PHONE },
  { action: 'delete', id: SHOP, phone: PHONE },
]

describe('who may use it', () => {
  it.each(COMMANDS)('AC-1 refuses $action from somebody not signed in', async (command) => {
    const reply = await run(command, null)
    expect(reply).toEqual({ status: 401, body: { error: 'signed-out' } })
    expectNothingChanged()
  })
  it.each(COMMANDS)('AC-1 refuses $action from a shop, calling nothing that changes data', async (command) => {
    const reply = await run(command, SHOP)
    expect(reply).toEqual({ status: 403, body: { error: 'not-admin' } })
    expect(w.deps.createUser).not.toHaveBeenCalled()
    expect(w.deps.setPassword).not.toHaveBeenCalled()
    expect(w.deps.setLocked).not.toHaveBeenCalled()
    expect(w.deps.setPhone).not.toHaveBeenCalled()
    expect(w.deps.deleteUser).not.toHaveBeenCalled()
    expectNothingChanged()
  })
  it.each(COMMANDS)('AC-1 carries out $action for an administrator', async (command) => {
    expectOk(await run(command))
  })
})

describe('creating an account', () => {
  it.each([
    NEW_PHONE,
    '0987 000 111',
    '0987.000.111',
    '0987-000-111',
    '+84987000111',
    '+84 987 000 111',
    '84987000111',
  ])('AC-2 creates %j under the 10-digit form', async (phone) => {
    const reply = await run({ action: 'create', phone, password: GOOD })
    expectOk(reply)
    expect(w.deps.createUser.mock.calls).toEqual([[NEW_PHONE, GOOD]])
    expect(reply.body).toMatchObject({ phone: NEW_PHONE })
  })
  it.each(['', '   ', '098700011', '09870001112', '9870001110', '+8498700011', '098700011a', '0123456789001'])(
    'AC-2 refuses the phone number %j',
    async (phone) => {
      expect(errorOf(await run({ action: 'create', phone, password: GOOD }))).toBe('bad-phone')
      expectNothingChanged()
    },
  )
  it.each(['', 'a', 'abc1234'])('AC-2 refuses the short password %j', async (password) => {
    expect(errorOf(await run({ action: 'create', phone: NEW_PHONE, password }))).toBe('bad-password')
    expectNothingChanged()
  })
  it('AC-2 accepts a password of exactly 8 characters', async () => {
    expectOk(await run({ action: 'create', phone: NEW_PHONE, password: 'abcd1234' }))
  })
  it.each([
    [NEW_PHONE, NEW_PHONE],
    ['+84987000111', NEW_PHONE],
    [NEW_PHONE, 'tiem987000111'],
    [NEW_PHONE, '0987.000.111'],
    [NEW_PHONE, 'aaaaaaaa'],
    [NEW_PHONE, '12345678'],
    [NEW_PHONE, '87654321'],
  ])('AC-2 refuses for %j the guessable password %j', async (phone, password) => {
    expect(errorOf(await run({ action: 'create', phone, password }))).toBe('guessable-password')
    expectNothingChanged()
  })
  it.each([PHONE, '+84912345678', '0912 345 678'])('AC-2 says %j is taken', async (phone) => {
    expect(errorOf(await run({ action: 'create', phone, password: GOOD }))).toBe('taken')
    expectNothingChanged()
  })
})

describe('creating an account for a number that is in use', () => {
  const create = (phone = NEW_PHONE) => run({ action: 'create', phone, password: GOOD })
  const addUser = (over: Partial<AuthUser>) => {
    w.users.push(user({ id: uuid(50), ...over }))
    before = w.data()
  }
  const expectTaken = async (reply: Promise<Reply>) => {
    expect(await reply).toEqual({ status: 409, body: { error: 'taken' } })
    expect(w.deps.createUser).not.toHaveBeenCalled()
    expectNothingChanged()
  }

  it.each([NEW_PHONE, '+84 987 000 111'])(
    'L4 refuses %j, kept on an account whose address was changed',
    async (phone) => {
      addUser({ email: 'doi-roi@example.com', phone: NEW_PHONE })
      await expectTaken(create(phone))
    },
  )
  it('L4 refuses a number whose address another account signs in with, though it keeps another number', async () => {
    addUser({ email: shopEmail(NEW_PHONE), phone: '0900000009' })
    await expectTaken(create())
  })
  it('L4 refuses a number kept on an administrator', async () => {
    w.users[0]!.phone = NEW_PHONE
    before = w.data()
    await expectTaken(create())
  })
  it('L4 refuses a number kept on an account on a later page', async () => {
    const pages = [structuredClone(w.users), [user({ id: uuid(50), phone: NEW_PHONE })]]
    w.deps.listUsers.mockImplementation(async (page) => pages[page - 1] ?? [])
    await expectTaken(create())
  })
  it('L4 still says taken when only the auth service knows', async () => {
    w.deps.createUser.mockResolvedValue('taken')
    expect(await create()).toEqual({ status: 409, body: { error: 'taken' } })
  })

  describe('when the accounts cannot all be read', () => {
    const brokenFrom = (broken: number) => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      w.deps.listUsers.mockImplementation(async (page) => {
        if (page >= broken) throw new Error('service down')
        return structuredClone(w.users)
      })
    }
    it.each([1, 2])('L4 fails without creating anything when page %i breaks', async (page) => {
      brokenFrom(page)
      await expect(create()).rejects.toThrow()
      expect(w.deps.createUser).not.toHaveBeenCalled()
      expectNothingChanged()
    })
    it('L4 says taken when the part that was read shows it', async () => {
      addUser({ email: 'doi-roi@example.com', phone: NEW_PHONE })
      brokenFrom(2)
      await expectTaken(create())
    })
  })
})

describe('giving a new password', () => {
  it('AC-3 changes the password of that shop only', async () => {
    expectOk(await run({ action: 'resetPassword', id: SHOP, password: GOOD }))
    expect(Object.fromEntries(w.passwords)).toEqual({
      ...Object.fromEntries(before.passwords),
      [SHOP]: GOOD,
    })
  })
  it.each([
    ['', 'bad-password'],
    ['abc1234', 'bad-password'],
    [PHONE, 'guessable-password'],
    ['tiem912345678', 'guessable-password'],
    ['aaaaaaaa', 'guessable-password'],
    ['12345678', 'guessable-password'],
  ])('AC-3 refuses the password %j as %s', async (password, error) => {
    expect(errorOf(await run({ action: 'resetPassword', id: SHOP, password }))).toBe(error)
    expectNothingChanged()
  })
})

describe('which phone number a new password is checked against', () => {
  const EMAIL_PHONE = '0987000111'
  const reset = async (stored: string | null, email: string, password: string) => {
    Object.assign(w.users[1]!, { phone: stored, email })
    before = w.data()
    return run({ action: 'resetPassword', id: SHOP, password })
  }
  const OUTSIDE = 'co.ba@example.com'

  it.each<[string, string | null, string, string]>([
    ['the stored number', PHONE, shopEmail(PHONE), PHONE],
    ['the stored number when the email has another', PHONE, shopEmail(EMAIL_PHONE), `tiem${PHONE}`],
    ['the stored number without its first 0', PHONE, shopEmail(EMAIL_PHONE), 'tiem912345678'],
    ['the stored number when the email is an outside one', PHONE, OUTSIDE, PHONE],
    ['the number in the email when none is stored', null, shopEmail(EMAIL_PHONE), `tiem${EMAIL_PHONE}`],
    ['one repeated character when there is no number', null, OUTSIDE, 'aaaaaaaa'],
    ['a run of digits when there is no number', null, OUTSIDE, '12345678'],
    ['a run of digits when our domain has no number', null, shopEmail('co-ba'), '87654321'],
  ])('P3 refuses %s', async (_name, stored, email, password) => {
    expect(errorOf(await reset(stored, email, password))).toBe('guessable-password')
    expectNothingChanged()
  })
  it.each<[string, string | null, string, string]>([
    ['the number in the email when another is stored', PHONE, shopEmail(EMAIL_PHONE), `tiem${EMAIL_PHONE}`],
    ['any phone number when the account has none', null, OUTSIDE, `tiem${PHONE}`],
    ['a number at an outside domain', null, `${PHONE}@example.com`, `tiem${PHONE}`],
    ['a tax code at our domain', null, shopEmail('0312345678001'), 'tiem0312345678001'],
  ])('P3 accepts a password with %s', async (_name, stored, email, password) => {
    expectOk(await reset(stored, email, password))
    expect(w.passwords.get(SHOP)).toBe(password)
  })
})

describe('locking and unlocking', () => {
  const lockedOf = async (id: string) => (await shops()).find((shop) => shop.id === id)?.locked

  it('AC-4 locks a shop', async () => {
    expect(await lockedOf(SHOP)).toBe(false)
    expectOk(await run({ action: 'lock', id: SHOP }))
    expect(w.deps.setLocked.mock.calls).toEqual([[SHOP, true]])
    expect(await lockedOf(SHOP)).toBe(true)
  })
  it('AC-4 unlocks a shop', async () => {
    expect(await lockedOf(LOCKED_SHOP)).toBe(true)
    expectOk(await run({ action: 'unlock', id: LOCKED_SHOP }))
    expect(w.deps.setLocked.mock.calls).toEqual([[LOCKED_SHOP, false]])
    expect(await lockedOf(LOCKED_SHOP)).toBe(false)
  })
})

describe('which accounts are shops', () => {
  const onAccount = [
    ['AC-3', 'resetPassword'],
    ['AC-4', 'lock'],
    ['AC-4', 'unlock'],
  ] as const
  it.each(onAccount)('%s %s answers not-found for an unknown id', async (_ac, action) => {
    for (const id of [uuid(999), 'khong-co']) {
      expect(errorOf(await run({ action, id, password: GOOD }))).toBe('not-found')
    }
    expectNothingChanged()
  })
  it.each(onAccount)('N1 %s %s answers not-a-shop for an administrator', async (_ac, action) => {
    expect(errorOf(await run({ action, id: ADMIN, password: GOOD }))).toBe('not-a-shop')
    expectNothingChanged()
  })
  it('N1 an administrator is not a shop even with an email like one', async () => {
    w.users[0]!.email = shopEmail('0900000001')
    before = w.data()
    for (const [, action] of onAccount) {
      expect(errorOf(await run({ action, id: ADMIN, password: GOOD }))).toBe('not-a-shop')
    }
    expect((await shops()).map((shop) => shop.id)).not.toContain(ADMIN)
    expectNothingChanged()
  })
  it('N1 resetPassword works on an account with an outside email', async () => {
    expectOk(await run({ action: 'resetPassword', id: OTHER, password: GOOD }))
    expect(w.passwords.get(OTHER)).toBe(GOOD)
  })
  it('N1 lock and unlock work on an account with an outside email', async () => {
    expectOk(await run({ action: 'lock', id: OTHER }))
    expect((await shopOf(OTHER))?.locked).toBe(true)
    expectOk(await run({ action: 'unlock', id: OTHER }))
    expect((await shopOf(OTHER))?.locked).toBe(false)
  })
})

describe('the list', () => {
  const KEYS = [
    'id',
    'phone',
    'shopName',
    'createdAt',
    'lastSignInAt',
    'locked',
    'entryCount',
    'lineCount',
    'noteBytes',
    'lastSyncedAt',
    'mismatch',
  ]

  it('AC-5 has one line per shop, with what the account knows', async () => {
    const list = await shops()
    expect(list.map((shop) => shop.id).sort()).toEqual([SHOP, LOCKED_SHOP, OTHER])
    expect(list.find((shop) => shop.id === SHOP)).toEqual({
      id: SHOP,
      phone: PHONE,
      shopName: 'Tạp hoá Cô Ba',
      createdAt: '2026-01-01T00:00:00.000Z',
      lastSignInAt: '2026-05-01T00:00:00.000Z',
      locked: false,
      entryCount: 12,
      lineCount: 15,
      noteBytes: 340,
      lastSyncedAt: '2026-05-02T00:00:00.000Z',
      mismatch: false,
    })
  })
  it('AC-5 shows a shop without a book as 0 lines, never synced', async () => {
    const shop = (await shops()).find((s) => s.id === LOCKED_SHOP)
    expect(shop?.entryCount).toBe(0)
    expect(shop?.lastSyncedAt || null).toBeNull()
  })
  it('N2 has an account with an outside email, and no administrator', async () => {
    const ids = (await shops()).map((shop) => shop.id)
    expect(ids).toContain(OTHER)
    expect(ids).not.toContain(ADMIN)
  })
  it.each<[string, string | null, string, string, boolean]>([
    ['the stored number, its own email', PHONE, shopEmail(PHONE), PHONE, false],
    ["the stored number over another number's email", PHONE, shopEmail(NEW_PHONE), PHONE, true],
    ['the stored number with an outside email', PHONE, 'co.ba@example.com', PHONE, true],
    ['the number in the email when none is stored', null, shopEmail(PHONE), PHONE, false],
    ['nothing for an outside email', null, 'co.ba@example.com', '', false],
    ['nothing for a number at an outside domain', null, `${PHONE}@example.com`, '', false],
    ['nothing for a tax code at our domain', null, shopEmail('0123456789001'), '', false],
    ['nothing for a name at our domain', null, shopEmail('co-ba'), '', false],
  ])('N2 shows as phone number %s', async (_name, stored, email, phone, mismatch) => {
    Object.assign(w.users[1]!, { phone: stored, email })
    expect(await shopOf(SHOP)).toMatchObject({ phone, mismatch })
  })
  it('N3 says the statistics were read', async () => {
    expect((await listing()).statsFailed).toBe(false)
  })
  it('N3 still has every account when the statistics fail', async () => {
    w.deps.stats.mockRejectedValue(new Error('database down'))
    const { shops: list, statsFailed } = await listing()
    expect(statsFailed).toBe(true)
    expect(list.map((shop) => shop.id).sort()).toEqual([SHOP, LOCKED_SHOP, OTHER])
    expect(list.map((shop) => shop.entryCount)).toEqual([null, null, null])
    expect(list.find((shop) => shop.id === SHOP)).toMatchObject({ phone: PHONE, locked: false })
    expect(list.find((shop) => shop.id === LOCKED_SHOP)?.locked).toBe(true)
  })
  it('N4 still shows the number an account was created for after its email changed', async () => {
    const reply = await run({ action: 'create', phone: '+84 987 000 111', password: GOOD })
    expectOk(reply)
    expect(w.deps.createUser.mock.calls[0]?.[0]).toBe(NEW_PHONE)
    const made = w.users.at(-1)!
    expect(await shopOf(made.id)).toMatchObject({ phone: NEW_PHONE, mismatch: false })
    made.email = 'doi-roi@example.com'
    expect(await shopOf(made.id)).toMatchObject({ phone: NEW_PHONE, mismatch: true })
  })
  it('AC-5 is empty when there are only administrators', async () => {
    w.users.splice(0, w.users.length, user({ id: ADMIN, email: 'quantri@example.com' }))
    expect(await shops()).toEqual([])
  })
  it('N2 carries no field but the eleven named, so no money', async () => {
    // Money slipped in by the service must not pass through either.
    w.deps.stats.mockResolvedValue([
      {
        shopId: SHOP,
        shopName: 'A',
        entryCount: 1,
        lineCount: 1,
        noteBytes: 0,
        lastSyncedAt: null,
        totalAmount: 5_000_000,
      } as ShopStats,
    ])
    const list = await shops()
    expect(list).toHaveLength(3)
    for (const shop of list) expect(Object.keys(shop).sort()).toEqual([...KEYS].sort())
    expect(JSON.stringify(await listing())).not.toMatch(/totalAmount|5000000/)
  })
})

describe('a list that comes in pages', () => {
  const shopUser = (n: number) => user({ id: uuid(n), email: shopEmail(`09000000${n}`) })
  const admin = user({ id: ADMIN, email: 'quantri@example.com' })
  /** Pages of accounts; from page `brokenFrom` on, the service fails. */
  const paged = (pages: AuthUser[][], brokenFrom = Infinity) =>
    w.deps.listUsers.mockImplementation(async (page) => {
      if (page >= brokenFrom) throw new Error('service down')
      return structuredClone(pages[page - 1] ?? [])
    })
  const ids = (list: ShopList) => list.shops.map((shop) => shop.id).sort()

  it.each<[string, AuthUser[][], number[]]>([
    ['no account at all', [], []],
    ['one page', [[admin, shopUser(11)]], [11]],
    ['several pages', [[admin, shopUser(11)], [shopUser(12), shopUser(13)], [shopUser(14)]], [11, 12, 13, 14]],
    ['a page of administrators only in between', [[shopUser(11)], [admin], [shopUser(12)]], [11, 12]],
  ])('P1 has every shop of %s and is complete', async (_name, pages, expected) => {
    paged(pages)
    const list = await listing()
    expect(ids(list)).toEqual(expected.map(uuid))
    expect(list.incomplete).toBe(false)
  })
  it.each([
    [2, [11]],
    [3, [11, 12, 13]],
  ])('P1 has the shops loaded before page %i failed, and says it is incomplete', async (broken, expected) => {
    paged([[admin, shopUser(11)], [shopUser(12), shopUser(13)], [shopUser(14)]], broken)
    const list = await listing()
    expect(ids(list)).toEqual(expected.map(uuid))
    expect(list.incomplete).toBe(true)
  })
  it('P1 gives no list when the first page fails', async () => {
    paged([[admin, shopUser(11)]], 1)
    // Failing may be a thrown error or a refusal; either way no list comes back.
    const reply = await run({ action: 'list' }).catch(() => null)
    if (reply) {
      expect(reply.status).toBeGreaterThanOrEqual(400)
      expect(reply.body).not.toHaveProperty('shops')
    }
  })
})

describe('how full things are', () => {
  const quiet = () => vi.spyOn(console, 'error').mockImplementation(() => {})

  it('says the most one shop may keep and how full the database is', async () => {
    const { limits, usage } = await listing()
    expect(limits).toEqual({ lines: 30_000, noteBytes: 5_242_880 })
    expect(usage).toEqual({ bytes: 12_345_678, limitBytes: 524_288_000 })
  })
  it('still has every shop and its counts when the database size cannot be read', async () => {
    quiet()
    w.deps.databaseBytes.mockRejectedValue(new Error('no answer'))
    const { shops: list, usage, limits } = await listing()
    expect(usage).toBeNull()
    expect(limits).toEqual({ lines: 30_000, noteBytes: 5_242_880 })
    expect(list.map((shop) => shop.id).sort()).toEqual([SHOP, LOCKED_SHOP, OTHER])
    expect(list.find((shop) => shop.id === SHOP)).toMatchObject({ lineCount: 15, noteBytes: 340 })
  })
  it('has no counts, but still the database size, when the statistics fail', async () => {
    quiet()
    w.deps.stats.mockRejectedValue(new Error('no answer'))
    const { shops: list, usage } = await listing()
    expect(list).toHaveLength(3)
    for (const shop of list) expect(shop).toMatchObject({ lineCount: null, noteBytes: null })
    expect(usage?.bytes).toBe(12_345_678)
  })
  it('counts 0 lines and 0 bytes for a shop without a book', async () => {
    expect(await shopOf(LOCKED_SHOP)).toMatchObject({ lineCount: 0, noteBytes: 0 })
  })
})

describe('the limits, next to what the database enforces', () => {
  const migration = (name: string) =>
    readFileSync(new URL(`../../migrations/${name}`, import.meta.url), 'utf8').replace(/--.*$/gm, '')
  /** Every number `variable` is compared with, products worked out. */
  const limitsOn = (variable: string, sql: string) =>
    [...sql.matchAll(new RegExp(`\\b${variable}\\s*>\\s*(\\d+(?:\\s*\\*\\s*\\d+)*)`, 'g'))].map((found) =>
      found[1]!.split('*').reduce((product, factor) => product * Number(factor), 1),
    )
  const QUOTA = '20270101170000_shop_quota.sql'
  const WRITES = '20270101180000_write_limits.sql'

  it.each([QUOTA, WRITES])('has the same number of lines as %s', (name) => {
    const found = limitsOn('line_count', migration(name))
    expect(found.length).toBeGreaterThan(0)
    expect(new Set(found)).toEqual(new Set([SHOP_LIMITS.lines]))
  })
  it('has the same room for notes as both checks of the quota', () => {
    expect(limitsOn('note_bytes', migration(QUOTA))).toEqual([SHOP_LIMITS.noteBytes, SHOP_LIMITS.noteBytes])
  })
})

describe('moving a shop to another phone number', () => {
  const change = (phone: unknown, id: string = SHOP) => run({ action: 'changePhone', id, phone })
  const expectRefused = async (reply: Promise<Reply>, error: string) => {
    expect(errorOf(await reply)).toBe(error)
    expect(w.deps.setPhone).not.toHaveBeenCalled()
    expectNothingChanged()
  }
  const addUser = (over: Partial<AuthUser>) => {
    w.users.push(user({ id: uuid(50), ...over }))
    before = w.data()
  }

  it.each([NEW_PHONE, '0987 000 111', '0987.000.111', '0987-000-111', '+84 987 000 111', '84987000111'])(
    'moves it to %j, kept and answered as 10 digits',
    async (phone) => {
      const reply = await change(phone)
      expect(reply).toEqual({ status: 200, body: { id: SHOP, phone: NEW_PHONE } })
      expect(w.deps.setPhone.mock.calls).toEqual([[SHOP, NEW_PHONE]])
      expect(await shopOf(SHOP)).toMatchObject({ phone: NEW_PHONE, mismatch: false })
    },
  )
  it('changes nothing else: not the password, not another account', async () => {
    expectOk(await change(NEW_PHONE))
    const after = w.data()
    expect(after.passwords).toEqual(before.passwords)
    expect(after.users.filter((u) => u.id !== SHOP)).toEqual(before.users.filter((u) => u.id !== SHOP))
  })
  it('gives a number to an account that has none', async () => {
    expectOk(await change(NEW_PHONE, OTHER))
    expect((await shopOf(OTHER))?.phone).toBe(NEW_PHONE)
  })
  it.each([
    '',
    '   ',
    '098700011',
    '09870001112',
    '9870001110',
    '+8498700011',
    '098700011a',
    null,
    987000111,
    [NEW_PHONE],
  ])('refuses %j as a bad phone number', (phone) => expectRefused(change(phone), 'bad-phone'))
  it.each([PHONE, '0912 345 678', '+84912345678', '84 912 345 678'])('refuses %j, the number it has', (phone) =>
    expectRefused(change(phone), 'same-phone'),
  )
  it.each([uuid(999), 'khong-co', ''])('answers not-found for the id %j', (id) =>
    expectRefused(change(NEW_PHONE, id), 'not-found'),
  )
  it('refuses an administrator', () => expectRefused(change(NEW_PHONE, ADMIN), 'not-a-shop'))

  it('refuses a number whose address another account signs in with', async () => {
    addUser({ email: shopEmail(NEW_PHONE) })
    await expectRefused(change('+84987000111'), 'taken')
  })
  it('refuses an address in use even when that account keeps another number', async () => {
    addUser({ email: shopEmail(NEW_PHONE), phone: '0900000009' })
    await expectRefused(change(NEW_PHONE), 'taken')
  })
  it('refuses a number kept on another account whose address was changed', async () => {
    addUser({ email: 'doi-roi@example.com', phone: NEW_PHONE })
    await expectRefused(change(NEW_PHONE), 'taken')
  })
  it('refuses a number used by an account on a later page', async () => {
    const pages = [structuredClone(w.users), [user({ id: uuid(50), email: shopEmail(NEW_PHONE) })]]
    w.deps.listUsers.mockImplementation(async (page) => pages[page - 1] ?? [])
    await expectRefused(change(NEW_PHONE), 'taken')
  })
  it('says taken when the auth service does', async () => {
    w.deps.setPhone.mockResolvedValue('taken')
    expect(await change(NEW_PHONE)).toEqual({ status: 409, body: { error: 'taken' } })
    expectNothingChanged()
  })

  describe('when the accounts cannot all be read', () => {
    const brokenFrom = (broken: number) => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      w.deps.listUsers.mockImplementation(async (page) => {
        if (page >= broken) throw new Error('service down')
        return structuredClone(w.users)
      })
    }
    it.each([1, 2])('fails without changing anything when page %i breaks', async (page) => {
      brokenFrom(page)
      await expect(change(NEW_PHONE)).rejects.toThrow()
      expect(w.deps.setPhone).not.toHaveBeenCalled()
      expectNothingChanged()
    })
    it('still says taken when the part that was read shows it', async () => {
      addUser({ email: shopEmail(NEW_PHONE) })
      brokenFrom(2)
      await expectRefused(change(NEW_PHONE), 'taken')
    })
  })
})

describe('giving a shop back the address of the number it keeps', () => {
  const repair = (phone = PHONE) => run({ action: 'changePhone', id: SHOP, phone })
  const shopWith = (email: string) => {
    Object.assign(w.users[1]!, { phone: PHONE, email })
    before = w.data()
  }

  it.each([
    ['an outside address', 'doi-roi@example.com', PHONE],
    ["another number's address", shopEmail(NEW_PHONE), PHONE],
    ['its number at an outside domain', `${PHONE}@example.com`, PHONE],
    ['an outside address, typed the +84 way', 'doi-roi@example.com', '+84 912 345 678'],
  ])('L3 repairs %s', async (_name, email, typed) => {
    shopWith(email)
    expect(await repair(typed)).toEqual({ status: 200, body: { id: SHOP, phone: PHONE } })
    expect(w.deps.setPhone.mock.calls).toEqual([[SHOP, PHONE]])
    expect(w.users[1]).toMatchObject({ phone: PHONE, email: shopEmail(PHONE) })
    expect(await shopOf(SHOP)).toMatchObject({ phone: PHONE, mismatch: false })
  })
  it('L3 says same-phone when the address is already the one of its number', async () => {
    shopWith(shopEmail(PHONE))
    expect(errorOf(await repair())).toBe('same-phone')
    expect(w.deps.setPhone).not.toHaveBeenCalled()
    expectNothingChanged()
  })
  it('L3 says taken when another account signs in with that address', async () => {
    shopWith('doi-roi@example.com')
    w.users[3]!.email = shopEmail(PHONE)
    before = w.data()
    expect(errorOf(await repair())).toBe('taken')
    expect(w.deps.setPhone).not.toHaveBeenCalled()
    expectNothingChanged()
  })
})

describe('erasing a shop', () => {
  const erase = (phone: unknown, id: string = SHOP) => run({ action: 'delete', id, phone })
  const expectRefused = async (reply: Promise<Reply>, error: string) => {
    expect(errorOf(await reply)).toBe(error)
    expect(w.deps.deleteUser).not.toHaveBeenCalled()
    expectNothingChanged()
  }

  it.each([PHONE, ' 0912 345 678 ', '0912.345.678', '0912-345-678', '+84 912 345 678', '84912345678'])(
    'erases that shop only, once its number is typed as %j',
    async (phone) => {
      expectOk(await erase(phone))
      expect(w.deps.deleteUser.mock.calls).toEqual([[SHOP]])
      expect((await shops()).map((shop) => shop.id).sort()).toEqual([LOCKED_SHOP, OTHER])
    },
  )
  it.each([
    '0900000002',
    '0912345679',
    '091234567',
    '912345678',
    SHOP,
    SHOP.slice(0, 8),
    '',
    '   ',
    undefined,
    null,
    912345678,
    true,
    [PHONE],
    { phone: PHONE },
  ])('erases nothing when %j is typed', (typed) => expectRefused(erase(typed), 'phone-mismatch'))

  it('goes by the number kept on the account, not the one in its address', async () => {
    Object.assign(w.users[1]!, { phone: PHONE, email: shopEmail(NEW_PHONE) })
    before = w.data()
    await expectRefused(erase(NEW_PHONE), 'phone-mismatch')
    expectOk(await erase(PHONE))
  })

  describe('that has no phone number', () => {
    const NAMELESS = 'abcdef12-0000-4000-8000-000000000009'
    beforeEach(() => {
      w.users.push(user({ id: NAMELESS, email: 'khong-so@example.com' }))
      before = w.data()
    })
    it.each(['abcdef12', ' ABCDEF12 '])('takes the first 8 characters of its id, typed as %j', async (typed) => {
      expectOk(await erase(typed, NAMELESS))
      expect(w.deps.deleteUser.mock.calls).toEqual([[NAMELESS]])
    })
    it.each(['', '  ', 'abcdef1', 'abcdef13', NAMELESS, PHONE, null])('erases nothing when %j is typed', (typed) =>
      expectRefused(erase(typed, NAMELESS), 'phone-mismatch'),
    )
  })

  it.each([uuid(999), 'khong-co', ''])('answers not-found for the id %j', (id) =>
    expectRefused(erase(PHONE, id), 'not-found'),
  )
  it('never erases an administrator, whatever is typed', async () => {
    await expectRefused(erase(ADMIN.slice(0, 8), ADMIN), 'not-a-shop')
    Object.assign(w.users[0]!, { phone: '0900000001', email: shopEmail('0900000001') })
    before = w.data()
    await expectRefused(erase('0900000001', ADMIN), 'not-a-shop')
  })
})

describe('malformed commands', () => {
  it.each<[string, unknown]>([
    ['undefined', undefined],
    ['null', null],
    ['text', 'list'],
    ['a number', 5],
    ['a list', []],
    ['an empty object', {}],
    ['an unknown action', { action: 'deleteAll', id: SHOP }],
    ['an empty action', { action: '' }],
    ['an action that is a number', { action: 1 }],
    ['an action named like an object method', { action: 'toString' }],
    ['create without anything', { action: 'create' }],
    ['create without a phone number', { action: 'create', password: GOOD }],
    ['create without a password', { action: 'create', phone: NEW_PHONE }],
    ['create with a numeric phone number', { action: 'create', phone: 987000111, password: GOOD }],
    ['create with a null password', { action: 'create', phone: NEW_PHONE, password: null }],
    ['create with a list as password', { action: 'create', phone: NEW_PHONE, password: [GOOD] }],
    ['resetPassword without an id', { action: 'resetPassword', password: GOOD }],
    ['resetPassword without a password', { action: 'resetPassword', id: SHOP }],
    ['resetPassword with a null password', { action: 'resetPassword', id: SHOP, password: null }],
    ['resetPassword with a numeric id', { action: 'resetPassword', id: 1, password: GOOD }],
    ['lock without an id', { action: 'lock' }],
    ['lock with a null id', { action: 'lock', id: null }],
    ['changePhone without an id', { action: 'changePhone', phone: NEW_PHONE }],
    ['changePhone without a phone number', { action: 'changePhone', id: SHOP }],
    ['changePhone with a numeric phone number', { action: 'changePhone', id: SHOP, phone: 987000111 }],
    ['delete without anything', { action: 'delete' }],
    ['delete without an id', { action: 'delete', phone: PHONE }],
    ['unlock without an id', { action: 'unlock' }],
    ['unlock with an object as id', { action: 'unlock', id: {} }],
  ])('AC-1..AC-5 refuses %s without throwing or changing anything', async (_name, command) => {
    const reply = await run(command)
    expect(reply.status).toBeGreaterThanOrEqual(400)
    expect(reply.status).toBeLessThan(500)
    expect(ADMIN_REFUSALS).toContain(errorOf(reply))
    expectNothingChanged()
  })
})

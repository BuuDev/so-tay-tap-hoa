// Two devices share one in-memory account server. Runs in node, with fake ports only.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BookChange, RemoteEntry } from '../../domain/revenue/sync'
import type { Entry } from '../../domain/revenue/entry'
import { normalizeSettings, type Settings, type SharedSettings } from '../../domain/settings/settings'
import {
  AccountLockedError,
  AuthError,
  EMPTY_SYNC_STATE,
  type Account,
  type AuthGateway,
  type RemoteBook,
  type RemoteShop,
  type SyncState,
} from '../ports'
import { createStore } from '../store'
import { createSync, type SyncQuestion } from './sync'

const PHONE = '0912345678'
const OTHER_PHONE = '0987654321'
const PASSWORD = 'mat-khau-1'
const DELAY = 100

const entry = (over: Partial<Entry> = {}): Entry => ({
  id: 'a',
  date: '2026-01-15',
  amount: 100_000,
  method: 'cash',
  note: '',
  ...over,
})
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

// The far side: accounts and one book per account, with times it hands out itself.
const makeServer = () => {
  const users = new Map<string, { password: string; account: Account }>()
  const books = new Map<string, { lines: Map<string, RemoteEntry>; shop: RemoteShop | null }>()
  let tick = 0
  const now = () => new Date(Date.UTC(2026, 0, 1) + ++tick * 1000).toISOString()
  const bookOf = (id: string) => {
    if (!books.has(id)) books.set(id, { lines: new Map(), shop: null })
    return books.get(id)!
  }
  const apply = (id: string, change: BookChange) => {
    const { lines } = bookOf(id)
    const old = lines.get(change.id)
    if (change.entry) lines.set(change.id, { entry: copy(change.entry), deleted: false, updatedAt: now() })
    else if (old) lines.set(change.id, { ...old, deleted: true, updatedAt: now() })
  }
  /** Lines of an account that are not removed. */
  const alive = (phone: string) => {
    const user = users.get(phone)
    if (!user) return []
    return [...bookOf(user.account.id).lines.values()]
      .filter((line) => !line.deleted)
      .map((line) => line.entry)
      .sort((a, b) => a.id.localeCompare(b.id))
  }
  return { users, bookOf, apply, alive, now }
}
type Server = ReturnType<typeof makeServer>

type Memory = { entries: Entry[]; settings: Settings; state: SyncState; session: Account | null }
const memory = (entries: Entry[] = [], settings: Partial<Settings> = {}): Memory => ({
  entries,
  settings: { ...normalizeSettings(null), ...settings },
  state: copy(EMPTY_SYNC_STATE),
  session: null,
})

// One run of the app on one device. Passing the same memory again is reopening the app.
const device = (server: Server, disk: Memory = memory()) => {
  const net = {
    offline: false,
    remoteDown: false,
    diskFull: false,
    failAfter: null as number | null,
    hold: null as Promise<void> | null,
    authLocked: false,
    /** What the account answers to a call instead of doing it. */
    refuse: {} as Partial<Record<keyof RemoteBook, Error>>,
  }
  const reach = () => {
    if (net.offline || net.remoteDown) throw new Error('offline')
  }
  const reachAuth = () => {
    if (net.offline) throw new AuthError('network')
    if (net.authLocked) throw new AuthError('locked')
  }
  const me = (call: keyof RemoteBook) => {
    reach()
    const refusal = net.refuse[call]
    if (refusal) throw refusal
    if (!disk.session) throw new Error('not signed in')
    return disk.session.id
  }
  const auth = {
    current: vi.fn(async () => {
      reachAuth()
      return disk.session
    }),
    signUp: vi.fn(async (phone: string, password: string) => {
      reachAuth()
      if (server.users.has(phone)) throw new AuthError('taken')
      const account = { id: `acc-${phone}`, phone }
      server.users.set(phone, { password, account })
      return (disk.session = account)
    }),
    signIn: vi.fn(async (phone: string, password: string) => {
      reachAuth()
      const user = server.users.get(phone)
      if (!user || user.password !== password) throw new AuthError('wrong')
      return (disk.session = user.account)
    }),
    signOut: vi.fn(async () => {
      disk.session = null
    }),
  } satisfies AuthGateway
  const remote = {
    pullEntries: vi.fn(async (since: string | null) =>
      copy(
        [...server.bookOf(me('pullEntries')).lines.values()].filter((line) => since === null || line.updatedAt > since),
      ),
    ),
    pushEntries: vi.fn(async (changes: BookChange[]) => {
      const id = me('pushEntries')
      const sent = copy(changes)
      if (net.hold) await net.hold
      for (const [index, change] of sent.entries()) {
        if (net.failAfter !== null && index >= net.failAfter) throw new Error('connection lost')
        server.apply(id, change)
      }
    }),
    pullShop: vi.fn(async () => copy(server.bookOf(me('pullShop')).shop)),
    pushShop: vi.fn(async (data: SharedSettings) => {
      const updatedAt = server.now()
      server.bookOf(me('pushShop')).shop = { data: copy(data), updatedAt }
      return updatedAt
    }),
  } satisfies RemoteBook
  const store = createStore({
    entries: {
      load: () => copy(disk.entries),
      save: (next) => {
        if (net.diskFull) throw new Error('QuotaExceededError')
        disk.entries = copy(next)
      },
    },
    settings: { load: () => copy(disk.settings), save: (next) => void (disk.settings = copy(next)) },
    clock: { now: () => new Date(2026, 2, 10, 12), today: () => '2026-03-10' },
  })
  const confirm = vi.fn(async (_question: SyncQuestion, _account: Account, _previous: Account | null) => true)
  const sync = createSync({
    book: store,
    auth,
    remote,
    state: { load: () => copy(disk.state), save: (next) => void (disk.state = copy(next)) },
    confirm,
    delay: DELAY,
  })

  const run = async () => {
    await vi.advanceTimersByTimeAsync(0)
    await sync.run()
  }
  const lines = () => [...store.entries.value].sort((a, b) => a.id.localeCompare(b.id))
  const write = (line: Entry) =>
    store.commitEntries([...store.entries.value.filter((e) => e.id !== line.id), line], 'ok')
  const remove = (id: string) =>
    store.commitEntries(
      store.entries.value.filter((e) => e.id !== id),
      'ok',
    )
  return { disk, net, auth, remote, store, confirm, sync, run, lines, write, remove }
}

let server: Server
beforeEach(() => {
  vi.useFakeTimers()
  server = makeServer()
})
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
})

// Device A creates the account; device B signs in to it.
const pair = async () => {
  const a = device(server)
  await a.sync.signUp(PHONE, PASSWORD)
  await a.run()
  const b = device(server)
  await b.sync.signIn(PHONE, PASSWORD)
  await b.run()
  return { a, b }
}

describe('signing up and in', () => {
  it('AC-1 signs up and then signs in on another device', async () => {
    const a = device(server)
    await expect(a.sync.signUp(PHONE, PASSWORD)).resolves.toBe('ok')
    const b = device(server)
    await expect(b.sync.signIn(PHONE, PASSWORD)).resolves.toBe('ok')
    expect(b.disk.state.accountId).toBe(a.disk.state.accountId)
    expect(b.disk.state.accountId).not.toBeNull()
  })
  it('AC-1 treats a phone number typed with spaces or hyphens as the same account', async () => {
    const a = device(server)
    await a.sync.signUp('0912-345-678', PASSWORD)
    const b = device(server)
    await expect(b.sync.signIn(' 0912 345 678 ', PASSWORD)).resolves.toBe('ok')
    expect([...server.users.keys()]).toEqual([PHONE])
  })
  it.each(['+84912345678', '84912345678', '+84 912 345 678', '0912 345 678', '0912.345.678', PHONE])(
    'R5 signs in to the same account with %j',
    async (typed) => {
      const a = device(server)
      await a.sync.signUp(PHONE, PASSWORD)
      const b = device(server)
      await expect(b.sync.signIn(typed, PASSWORD)).resolves.toBe('ok')
      expect(b.auth.signIn.mock.calls).toEqual([[PHONE, PASSWORD]])
      expect(b.disk.state.accountId).toBe(a.disk.state.accountId)
      expect(b.disk.state.phone).toBe(PHONE)
    },
  )
  it('AC-1 leaves the device without an account when the password is wrong', async () => {
    await device(server).sync.signUp(PHONE, PASSWORD)
    const b = device(server, memory([entry()]))
    await expect(b.sync.signIn(PHONE, 'sai-mat-khau')).rejects.toBeInstanceOf(AuthError)
    expect(b.disk.state.accountId).toBeNull()
    expect(b.lines()).toEqual([entry()])
  })
})

describe('two devices on one account', () => {
  it('AC-2 shows on B a line written on A', async () => {
    const { a, b } = await pair()
    a.write(entry())
    await a.run()
    await b.run()
    expect(b.lines()).toEqual([entry()])
    expect(b.disk.entries).toEqual([entry()])
  })
  it('AC-2 shows it to a device that signs in later, without asking', async () => {
    const a = device(server)
    await a.sync.signUp(PHONE, PASSWORD)
    a.write(entry())
    await a.run()
    const b = device(server)
    await b.sync.signIn(PHONE, PASSWORD)
    await b.run()
    expect(b.lines()).toEqual([entry()])
    expect(b.confirm).not.toHaveBeenCalled()
  })
  it('AC-2 carries an edit across', async () => {
    const { a, b } = await pair()
    a.write(entry())
    await a.run()
    await b.run()
    b.write(entry({ amount: 5, note: 'sửa' }))
    await b.run()
    await a.run()
    expect(a.lines()).toEqual([entry({ amount: 5, note: 'sửa' })])
  })
  it('AC-2 keeps the lines both devices wrote', async () => {
    const { a, b } = await pair()
    a.write(entry({ id: '1' }))
    b.write(entry({ id: '2' }))
    await a.run()
    await b.run()
    await a.run()
    expect(a.lines()).toEqual([entry({ id: '1' }), entry({ id: '2' })])
    expect(b.lines()).toEqual(a.lines())
  })
  it('AC-2 lets the version the account received last win', async () => {
    const { a, b } = await pair()
    a.write(entry())
    await a.run()
    await b.run()
    a.net.offline = true
    a.write(entry({ amount: 1 }))
    b.write(entry({ amount: 2 }))
    await b.run()
    a.net.offline = false
    await a.run()
    await b.run()
    expect(server.alive(PHONE)).toEqual([entry({ amount: 1 })])
    expect(a.lines()).toEqual([entry({ amount: 1 })])
    expect(b.lines()).toEqual([entry({ amount: 1 })])
  })
})

describe('writing without a network or an account', () => {
  it('AC-3 calls neither auth nor the account while no account owns the book', async () => {
    const a = device(server)
    await vi.advanceTimersByTimeAsync(0)
    vi.clearAllMocks()
    expect(a.write(entry())).toBe(true)
    a.store.updateSettings({ shopName: 'Cô Ba' })
    a.remove('a')
    await vi.advanceTimersByTimeAsync(60_000)
    for (const call of [...Object.values(a.auth), ...Object.values(a.remote)]) expect(call).not.toHaveBeenCalled()
  })
  it('AC-3 does not touch the account when asked to sync before signing in', async () => {
    const a = device(server, memory([entry()]))
    await a.run()
    for (const call of Object.values(a.remote)) expect(call).not.toHaveBeenCalled()
    expect(a.lines()).toEqual([entry()])
  })
  it('AC-3 sends a new line by itself shortly after it is written', async () => {
    const { a } = await pair()
    a.write(entry())
    await vi.advanceTimersByTimeAsync(60_000)
    expect(server.alive(PHONE)).toEqual([entry()])
  })
  // 'offline': nothing answers. 'remoteDown': the session is known but the book cannot be reached.
  it.each(['offline', 'remoteDown'] as const)('AC-3 keeps writing and queues the line (%s)', async (kind) => {
    const { a } = await pair()
    a.net[kind] = true
    expect(a.write(entry())).toBe(true)
    await a.run()
    expect(a.lines()).toEqual([entry()])
    expect(Object.keys(a.disk.state.pending)).toEqual(['a'])
    a.net[kind] = false
    await a.run()
    expect(server.alive(PHONE)).toEqual([entry()])
    expect(a.disk.state.pending).toEqual({})
  })
  it('AC-3 still has the queue after the app is closed and reopened', async () => {
    const { a } = await pair()
    a.net.offline = true
    a.write(entry())
    await a.run()
    const reopened = device(server, a.disk)
    await reopened.run()
    expect(server.alive(PHONE)).toEqual([entry()])
  })
  it('AC-3 neither doubles nor loses lines when sending breaks halfway', async () => {
    const { a, b } = await pair()
    const list = ['1', '2', '3'].map((id) => entry({ id }))
    a.net.failAfter = 1
    a.store.commitEntries(list, 'ok')
    await a.run()
    expect(a.lines()).toEqual(list)
    a.net.failAfter = null
    await a.run()
    await b.run()
    expect(server.alive(PHONE)).toEqual(list)
    expect(a.lines()).toEqual(list)
    expect(b.lines()).toEqual(list)
  })
  it('AC-3 also sends an edit made while the previous version was on its way', async () => {
    const { a } = await pair()
    let release = () => {}
    a.net.hold = new Promise<void>((resolve) => (release = resolve))
    a.write(entry({ amount: 1 }))
    const first = a.run()
    await vi.advanceTimersByTimeAsync(0)
    a.write(entry({ amount: 2 }))
    a.net.hold = null
    release()
    await first
    await vi.advanceTimersByTimeAsync(60_000)
    await a.run()
    expect(server.alive(PHONE)).toEqual([entry({ amount: 2 })])
    expect(a.lines()).toEqual([entry({ amount: 2 })])
  })
  it('AC-3 keeps the book after signing out and sends later changes on signing in again', async () => {
    const { a } = await pair()
    a.write(entry({ id: '1' }))
    await a.run()
    await a.sync.signOut()
    expect(a.lines()).toEqual([entry({ id: '1' })])
    expect(a.write(entry({ id: '2' }))).toBe(true)
    await a.run()
    expect(server.alive(PHONE)).toEqual([entry({ id: '1' })])
    expect(Object.keys(a.disk.state.pending)).toEqual(['2'])
    a.confirm.mockClear()
    await a.sync.signIn(PHONE, PASSWORD)
    await a.run()
    expect(server.alive(PHONE)).toEqual([entry({ id: '1' }), entry({ id: '2' })])
    expect(a.confirm).not.toHaveBeenCalled()
  })
})

describe('removing', () => {
  const both = async () => {
    const { a, b } = await pair()
    a.write(entry())
    await a.run()
    await b.run()
    return { a, b }
  }
  it('AC-4 removes on B what A removed, and it does not come back', async () => {
    const { a, b } = await both()
    a.remove('a')
    await a.run()
    await b.run()
    await b.run()
    await a.run()
    expect(a.lines()).toEqual([])
    expect(b.lines()).toEqual([])
    expect(server.alive(PHONE)).toEqual([])
  })
  it('AC-4 remembers a removal made offline', async () => {
    const { a, b } = await both()
    a.net.offline = true
    a.remove('a')
    await a.run()
    const reopened = device(server, a.disk)
    await reopened.run()
    await b.run()
    expect(reopened.lines()).toEqual([])
    expect(b.lines()).toEqual([])
  })
  it('AC-4 keeps it removed when B with the old copy writes something else', async () => {
    const { a, b } = await both()
    a.remove('a')
    await a.run()
    b.write(entry({ id: 'b' }))
    await b.run()
    await a.run()
    expect(server.alive(PHONE)).toEqual([entry({ id: 'b' })])
    expect(a.lines()).toEqual([entry({ id: 'b' })])
    expect(b.lines()).toEqual([entry({ id: 'b' })])
  })
})

describe('taking back and writing again while another device is at work', () => {
  const kept = entry({ id: 'kept' })
  const gone = entry({ id: 'gone', amount: 5 })
  const theirs = entry({ id: 'theirs', amount: 8 })

  it.each(['before', 'after'] as const)('gives a removed line back to both, sent %s the removal was', async (when) => {
    const { a, b } = await pair()
    a.write(kept)
    a.write(gone)
    await a.run()
    await b.run()
    a.store.removeEntry('gone', 'xoá')
    const undo = a.store.toast.value?.undo
    b.write(theirs)
    await b.run()
    if (when === 'after') await a.run()
    undo?.()
    await a.run()
    await b.run()
    const all = [gone, kept, theirs]
    expect(a.lines()).toEqual(all)
    expect(b.lines()).toEqual(all)
    expect(server.alive(PHONE)).toEqual(all)
  })
  it('brings a line back everywhere when it was being changed here as the other device removed it', async () => {
    const { a, b } = await pair()
    a.write(gone)
    await a.run()
    await b.run()
    b.remove('gone')
    await b.run()
    await a.run()
    expect(a.lines()).toEqual([])
    const { date, method, note } = gone
    expect(a.store.recordEntry({ id: 'gone', date, method, note, amount: 6 }, 'đã lưu')).toBe(true)
    await a.run()
    await b.run()
    const changed = [{ ...gone, amount: 6 }]
    expect(a.lines()).toEqual(changed)
    expect(b.lines()).toEqual(changed)
    expect(server.alive(PHONE)).toEqual(changed)
  })
})

describe('first sign-in on a device that already has a book', () => {
  const accountWith = async (list: Entry[]) => {
    const a = device(server)
    await a.sync.signUp(PHONE, PASSWORD)
    a.store.commitEntries(list, 'ok')
    await a.run()
    return a
  }
  const mine = [entry({ id: '1' }), entry({ id: '2' }), entry({ id: '3', amount: 3 })]
  const theirs = [entry({ id: '3', amount: 30 }), entry({ id: '4' })]
  const joined = [entry({ id: '1' }), entry({ id: '2' }), entry({ id: '3', amount: 30 }), entry({ id: '4' })]

  it('AC-6 asks to join, then has 4 lines from 3 and 2 with one shared', async () => {
    const a = await accountWith(theirs)
    const b = device(server, memory(mine))
    await expect(b.sync.signIn(PHONE, PASSWORD)).resolves.toBe('ok')
    await b.run()
    await a.run()
    expect(b.confirm).toHaveBeenCalledTimes(1)
    expect(b.confirm.mock.calls[0]?.[0]).toBe('join')
    expect(b.lines()).toEqual(joined)
    expect(a.lines()).toEqual(joined)
    expect(server.alive(PHONE)).toEqual(joined)
  })
  it('AC-6 leaves everything as it was when the person says no', async () => {
    await accountWith(theirs)
    const b = device(server, memory(mine))
    b.confirm.mockResolvedValue(false)
    await expect(b.sync.signIn(PHONE, PASSWORD)).resolves.toBe('declined')
    await b.run()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(b.lines()).toEqual(mine)
    expect(b.disk.entries).toEqual(mine)
    expect(b.disk.state.accountId).toBeNull()
    expect(b.auth.signOut).toHaveBeenCalled()
    expect(b.disk.session).toBeNull()
    expect(server.alive(PHONE)).toEqual(theirs)
  })
  it('AC-6 drops a shared line the account has removed', async () => {
    const a = await accountWith([entry({ id: '1' })])
    a.remove('1')
    await a.run()
    const b = device(server, memory([entry({ id: '1' }), entry({ id: '2' })]))
    await b.sync.signIn(PHONE, PASSWORD)
    await b.run()
    expect(b.lines()).toEqual([entry({ id: '2' })])
    expect(server.alive(PHONE)).toEqual([entry({ id: '2' })])
  })
  it('AC-6 R3 asks to join when creating the account, then uploads the book', async () => {
    const a = device(server, memory(mine))
    await expect(a.sync.signUp(PHONE, PASSWORD)).resolves.toBe('ok')
    await a.run()
    expect(a.confirm).toHaveBeenCalledTimes(1)
    expect(a.confirm.mock.calls[0]?.[0]).toBe('join')
    expect(server.alive(PHONE)).toEqual(mine)
    expect(a.lines()).toEqual(mine)
  })
  it('AC-6 R3 keeps the book without an account when joining is refused at sign-up', async () => {
    const a = device(server, memory(mine))
    a.confirm.mockResolvedValue(false)
    await expect(a.sync.signUp(PHONE, PASSWORD)).resolves.toBe('declined')
    await a.run()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(a.confirm.mock.calls[0]?.[0]).toBe('join')
    expect(a.lines()).toEqual(mine)
    expect(a.disk.entries).toEqual(mine)
    expect(a.disk.state.accountId).toBeNull()
    expect(a.disk.session).toBeNull()
    expect(server.alive(PHONE)).toEqual([])
  })
  it('AC-6 does not ask a device with no lines', async () => {
    await accountWith(theirs)
    const b = device(server)
    await b.sync.signIn(PHONE, PASSWORD)
    expect(b.confirm).not.toHaveBeenCalled()
  })
  // B holds the book of PHONE and is signed out; OTHER_PHONE has a book of its own.
  const holdingAnotherBook = async () => {
    const other = device(server)
    await other.sync.signUp(OTHER_PHONE, PASSWORD)
    other.write(entry({ id: 'new' }))
    await other.run()
    const b = device(server)
    await b.sync.signUp(PHONE, PASSWORD)
    b.write(entry({ id: 'old' }))
    await b.run()
    await b.sync.signOut()
    b.confirm.mockClear()
    b.auth.signOut.mockClear()
    return b
  }
  const oldAccount = { id: `acc-${PHONE}`, phone: PHONE }
  const newAccount = { id: `acc-${OTHER_PHONE}`, phone: OTHER_PHONE }
  const expectStillOnOldBook = (b: ReturnType<typeof device>, lines: Entry[]) => {
    expect(b.lines()).toEqual(lines)
    expect([...b.disk.entries].sort((x, y) => x.id.localeCompare(y.id))).toEqual(lines)
    expect(b.disk.state.accountId).toBe(oldAccount.id)
    expect(b.disk.session).toBeNull()
    expect(b.auth.signOut).toHaveBeenCalled()
    expect(server.alive(OTHER_PHONE)).toEqual([entry({ id: 'new' })])
  }
  const expectOnNewBook = (b: ReturnType<typeof device>) => {
    expect(b.lines()).toEqual([entry({ id: 'new' })])
    expect(b.disk.state.accountId).toBe(newAccount.id)
    expect(b.disk.state.pending).toEqual({})
    expect(server.alive(OTHER_PHONE)).toEqual([entry({ id: 'new' })])
    expect(server.alive(PHONE)).toEqual([entry({ id: 'old' })])
  }

  it('AC-6 R2 asks to switch, naming the old account, then holds only the new book', async () => {
    const b = await holdingAnotherBook()
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('ok')
    await b.run()
    expect(b.confirm.mock.calls).toEqual([['switch', newAccount, oldAccount]])
    expectOnNewBook(b)
  })
  it('AC-6 R2 stays on the old account when switching is refused', async () => {
    const b = await holdingAnotherBook()
    b.confirm.mockResolvedValue(false)
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('declined')
    await b.run()
    expectStillOnOldBook(b, [entry({ id: 'old' })])
  })
  it('AC-6 R1 does not switch while the old account still has an unsent line', async () => {
    const b = await holdingAnotherBook()
    b.write(entry({ id: 'unsent' }))
    const pending = copy(b.disk.state.pending)
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('unsent')
    await b.run()
    expect(b.confirm).not.toHaveBeenCalled()
    expect(b.disk.state.pending).toEqual(pending)
    expectStillOnOldBook(b, [entry({ id: 'old' }), entry({ id: 'unsent' })])
  })
  it('AC-6 R1 does not switch while a removal is unsent', async () => {
    const b = await holdingAnotherBook()
    b.remove('old')
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('unsent')
    expect(b.confirm).not.toHaveBeenCalled()
    expectStillOnOldBook(b, [])
    expect(Object.keys(b.disk.state.pending)).toEqual(['old'])
  })
  it('AC-6 R1 does not switch while the shop details are unsent', async () => {
    const b = await holdingAnotherBook()
    b.store.updateSettings({ shopName: 'Chưa gửi' })
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('unsent')
    expect(b.confirm).not.toHaveBeenCalled()
    expect(b.store.settings.shopName).toBe('Chưa gửi')
    expectStillOnOldBook(b, [entry({ id: 'old' })])
  })
  it('AC-6 R1 switches without asking once the person accepts losing the unsent line', async () => {
    const b = await holdingAnotherBook()
    b.write(entry({ id: 'unsent' }))
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD, true)).resolves.toBe('ok')
    await b.run()
    expect(b.confirm).not.toHaveBeenCalled()
    expectOnNewBook(b)
  })

  it.each(['signIn', 'signUp'] as const)('AC-6 R4 %s answers unreachable and changes nothing', async (how) => {
    if (how === 'signIn') await accountWith(theirs)
    const b = device(server, memory(mine))
    b.net.remoteDown = true
    await expect(b.sync[how](PHONE, PASSWORD)).resolves.toBe('unreachable')
    expect(b.lines()).toEqual(mine)
    expect(b.disk.entries).toEqual(mine)
    expect(b.disk.state.accountId).toBeNull()
    expect(b.disk.session).toBeNull()
    expect(b.auth.signOut).toHaveBeenCalled()
  })
  it('AC-6 R4 keeps the old account when the new book cannot be fetched', async () => {
    const b = await holdingAnotherBook()
    b.net.remoteDown = true
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('unreachable')
    expectStillOnOldBook(b, [entry({ id: 'old' })])
  })
  it.each<[string, Entry[]]>([
    ['an empty device', []],
    ['a device with its own book', mine],
  ])('AC-6 R5 answers unsaved on %s that cannot store the book', async (_name, local) => {
    await accountWith(theirs)
    const b = device(server, memory(local))
    b.net.diskFull = true
    await expect(b.sync.signIn(PHONE, PASSWORD)).resolves.toBe('unsaved')
    expect(b.lines()).toEqual(local)
    expect(b.disk.state.accountId).toBeNull()
    expect(b.disk.session).toBeNull()
    expect(b.auth.signOut).toHaveBeenCalled()
    expect(server.alive(PHONE)).toEqual(theirs)
  })
  it('AC-6 R5 keeps the old account when the new book cannot be stored', async () => {
    const b = await holdingAnotherBook()
    b.net.diskFull = true
    await expect(b.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('unsaved')
    expectStillOnOldBook(b, [entry({ id: 'old' })])
    expect(server.alive(PHONE)).toEqual([entry({ id: 'old' })])
  })
})

describe('what the person is told', () => {
  it('AC-3 R8 says none while no account owns the book', async () => {
    const a = device(server, memory([entry()]))
    await a.run()
    expect(a.sync.status.value).toBe('none')
  })
  it('AC-3 R8 says synced with nothing pending after sending', async () => {
    const { a } = await pair()
    a.write(entry())
    await a.run()
    expect(a.sync.status.value).toBe('synced')
    expect(a.sync.pendingCount.value).toBe(0)
  })
  it('AC-3 R8 says waiting and counts each changed line once', async () => {
    const { a } = await pair()
    a.write(entry({ id: 'gone' }))
    await a.run()
    a.net.remoteDown = true
    a.write(entry({ id: '1' }))
    a.write(entry({ id: '1', amount: 2 }))
    a.write(entry({ id: '2' }))
    a.remove('gone')
    await a.run()
    expect(a.sync.status.value).toBe('waiting')
    expect(a.sync.pendingCount.value).toBe(3)
  })
  it('AC-3 R8 counts unsent shop details as one more', async () => {
    const { a } = await pair()
    a.net.remoteDown = true
    a.store.updateSettings({ shopName: 'A' })
    a.store.updateSettings({ address: 'B' })
    await a.run()
    expect(a.sync.pendingCount.value).toBe(1)
    a.write(entry())
    await a.run()
    expect(a.sync.status.value).toBe('waiting')
    expect(a.sync.pendingCount.value).toBe(2)
    a.net.remoteDown = false
    await a.run()
    expect(a.sync.status.value).toBe('synced')
    expect(a.sync.pendingCount.value).toBe(0)
  })
  it('AC-3 R8 says signed-out when the account owns the book but nobody is signed in', async () => {
    const { a } = await pair()
    a.disk.session = null
    await a.run()
    expect(a.sync.status.value).toBe('signed-out')
  })
})

describe('an account that refuses', () => {
  const LOCKED = {
    pullEntries: new AccountLockedError(),
    pushEntries: new AccountLockedError(),
    pullShop: new AccountLockedError(),
    pushShop: new AccountLockedError(),
  }
  type Device = ReturnType<typeof device>
  const lock: Record<string, (d: Device, on: boolean) => void> = {
    'the book': (d, on) => void (d.net.refuse = on ? LOCKED : {}),
    'the session': (d, on) => void (d.net.authLocked = on),
  }

  it.each(Object.keys(lock))('N7 says locked and keeps everything when %s is locked, then catches up', async (what) => {
    const { a } = await pair()
    a.write(entry({ id: '1' }))
    await a.run()
    lock[what]!(a, true)
    a.write(entry({ id: '2' }))
    a.store.updateSettings({ shopName: 'Cô Ba' })
    await a.run()
    expect(a.sync.status.value).toBe('locked')
    expect(a.sync.pendingCount.value).toBe(2)
    expect(a.lines()).toEqual([entry({ id: '1' }), entry({ id: '2' })])
    expect(a.disk.entries).toHaveLength(2)

    expect(a.write(entry({ id: '3' }))).toBe(true)
    await a.run()
    expect(a.sync.status.value).toBe('locked')
    expect(a.sync.pendingCount.value).toBe(3)
    expect(a.lines().map((line) => line.id)).toEqual(['1', '2', '3'])
    expect(server.alive(PHONE)).toEqual([entry({ id: '1' })])

    lock[what]!(a, false)
    await a.run()
    expect(a.sync.status.value).toBe('synced')
    expect(a.sync.pendingCount.value).toBe(0)
    expect(server.alive(PHONE).map((line) => line.id)).toEqual(['1', '2', '3'])
  })
  // One call at a time: each must be enough on its own to say locked.
  it.each<[keyof RemoteBook, (d: Device) => unknown, number]>([
    ['pullEntries', () => {}, 0],
    ['pullShop', () => {}, 0],
    ['pushEntries', (d) => d.write(entry()), 1],
    ['pushShop', (d) => d.store.updateSettings({ shopName: 'Cô Ba' }), 1],
  ])('N7 says locked when only %s is refused', async (call, change, waiting) => {
    const { a } = await pair()
    a.net.refuse = { [call]: new AccountLockedError() }
    change(a)
    const lines = a.lines()
    await a.run()
    expect(a.remote[call]).toHaveBeenCalled()
    expect(a.sync.status.value).toBe('locked')
    expect(a.sync.pendingCount.value).toBe(waiting)
    expect(a.lines()).toEqual(lines)
  })
  it('N8 waits with the queue kept, and does not keep sending, when the account is full', async () => {
    const { a } = await pair()
    a.net.refuse = { pushEntries: new Error('over the limit') }
    const list = ['1', '2', '3'].map((id) => entry({ id }))
    a.store.commitEntries(list, 'ok')
    a.remote.pushEntries.mockClear()
    await a.run()
    expect(a.sync.status.value).toBe('waiting')
    expect(a.sync.pendingCount.value).toBe(3)
    expect(a.lines()).toEqual(list)
    const calls = a.remote.pushEntries.mock.calls.length
    expect(calls).toBeGreaterThanOrEqual(1)
    expect(calls).toBeLessThanOrEqual(3)
  })
})

describe('shop details and device preferences', () => {
  it.each<[string, Partial<Settings>]>([
    ['shop name', { shopName: 'Tạp hoá Cô Ba' }],
    ['tax rates', { threshold: 123_000_000, vatRate: 2, pitRate: 1 }],
    ['notebook totals', { notebookTotals: { '2026-01': 5_000_000 } }],
    ['closed days', { daysOff: ['2026-01-01'] }],
  ])('AC-7 shows on B the %s changed on A', async (_name, change) => {
    const { a, b } = await pair()
    a.store.updateSettings(change)
    await a.run()
    await b.run()
    expect(b.store.settings).toMatchObject(change)
    expect(b.disk.settings).toMatchObject(change)
  })
  it('AC-7 reopens a closed day on B too', async () => {
    const { a, b } = await pair()
    a.store.markDayOff('2026-01-01', true)
    await a.run()
    await b.run()
    a.store.markDayOff('2026-01-01', false)
    await a.run()
    await b.run()
    expect(b.store.settings.daysOff).toEqual([])
  })
  it('AC-7 keeps the text size and typing unit of each device', async () => {
    const { a, b } = await pair()
    b.store.updateSettings({ fontScale: 'normal', typingUnit: 1000 })
    a.store.updateSettings({ fontScale: 'xlarge', typingUnit: 1, shopName: 'A' })
    await a.run()
    await b.run()
    expect(b.store.settings.shopName).toBe('A')
    expect(b.store.settings.fontScale).toBe('normal')
    expect(b.store.settings.typingUnit).toBe(1000)
  })
  it('AC-7 R7 keeps the tax rates of the device when the account has none set', async () => {
    const id = `acc-${PHONE}`
    server.users.set(PHONE, { password: PASSWORD, account: { id, phone: PHONE } })
    server.bookOf(id).shop = { data: {}, updatedAt: server.now() }
    const b = device(server, memory([], { threshold: 123_000_000, vatRate: 2, pitRate: 3 }))
    await expect(b.sync.signIn(PHONE, PASSWORD)).resolves.toBe('ok')
    await b.run()
    expect(b.store.settings).toMatchObject({ threshold: 123_000_000, vatRate: 2, pitRate: 3 })
  })
  it.each([
    ['a tax code', '0312345678'],
    ['no tax code', ''],
  ])('R4 signing in to an account without shop details leaves %s as it was', async (_name, taxCode) => {
    const id = `acc-${PHONE}`
    server.users.set(PHONE, { password: PASSWORD, account: { id, phone: PHONE } })
    const b = device(server, memory([entry()], { taxCode }))
    await expect(b.sync.signIn(PHONE, PASSWORD)).resolves.toBe('ok')
    expect(b.store.settings.taxCode).toBe(taxCode)
    await b.run()
    expect(b.store.settings.taxCode).toBe(taxCode)
    expect(b.disk.settings.taxCode).toBe(taxCode)
  })
  it('R4 joining an account whose shop has no tax code keeps the one on the device', async () => {
    const a = device(server, memory([], { shopName: 'Tài khoản' }))
    await a.sync.signUp(PHONE, PASSWORD)
    await a.run()
    const b = device(server, memory([entry()], { taxCode: '0312345678' }))
    await b.sync.signIn(PHONE, PASSWORD)
    await b.run()
    expect(b.store.settings.taxCode).toBe('0312345678')
    expect(a.store.settings.taxCode).toBe('')
  })
  it('AC-7 joins the settings of a device signing in for the first time', async () => {
    const a = device(server, memory([], { shopName: 'Tài khoản', daysOff: ['2026-01-01'], vatRate: 4 }))
    await a.sync.signUp(PHONE, PASSWORD)
    await a.run()
    const b = device(server, memory([], { address: 'Chợ Lớn', daysOff: ['2026-01-02'], vatRate: 2 }))
    await b.sync.signIn(PHONE, PASSWORD)
    await b.run()
    await a.run()
    for (const d of [a, b]) {
      expect(d.store.settings).toMatchObject({ shopName: 'Tài khoản', address: 'Chợ Lớn', vatRate: 4 })
      expect([...d.store.settings.daysOff].sort()).toEqual(['2026-01-01', '2026-01-02'])
    }
  })
})

describe('an account an administrator moved to another phone number', () => {
  const NEW_PHONE = '0987000111'
  /** The same account, now under another number. */
  const move = () => {
    const user = server.users.get(PHONE)!
    const account = { ...user.account, phone: NEW_PHONE }
    server.users.delete(PHONE)
    server.users.set(NEW_PHONE, { ...user, account })
    return account
  }

  it('shows and remembers the new number once the session is renewed', async () => {
    const { a } = await pair()
    expect(a.sync.account.value?.phone).toBe(PHONE)
    a.disk.session = move()
    await a.run()
    expect(a.sync.account.value).toEqual({ id: `acc-${PHONE}`, phone: NEW_PHONE })
    expect(a.disk.state.phone).toBe(NEW_PHONE)
    expect(device(server, a.disk).sync.account.value?.phone).toBe(NEW_PHONE)
  })
  it('keeps the book and still sends what was waiting', async () => {
    const { a, b } = await pair()
    a.write(entry())
    a.disk.session = move()
    await a.run()
    expect(a.sync.status.value).toBe('synced')
    expect(a.lines()).toEqual([entry()])
    await b.run()
    expect(b.lines()).toEqual([entry()])
  })
  it('asks nothing when signing in again with the new number', async () => {
    const { a } = await pair()
    a.write(entry())
    await a.run()
    await a.sync.signOut()
    move()
    await expect(a.sync.signIn(NEW_PHONE, PASSWORD)).resolves.toBe('ok')
    expect(a.confirm).not.toHaveBeenCalled()
    expect(a.disk.state.phone).toBe(NEW_PHONE)
    expect(a.lines()).toEqual([entry()])
  })
})

describe('an account that has no phone number any more', () => {
  /** Signed in as the same account, whose number turned out to be no number at all. */
  const WITHOUT_NUMBER: Account = { id: `acc-${PHONE}`, phone: '' }

  it('does not go by the number remembered from before', async () => {
    const { a } = await pair()
    a.disk.session = WITHOUT_NUMBER
    await a.run()
    expect(a.sync.account.value).toEqual(WITHOUT_NUMBER)
    expect(a.disk.state.phone).toBe('')
    expect(device(server, a.disk).sync.account.value?.phone).toBe('')
  })
  it('keeps the book, and still sends what was waiting', async () => {
    const { a, b } = await pair()
    a.write(entry())
    a.disk.session = WITHOUT_NUMBER
    await a.run()
    expect(a.sync.status.value).toBe('synced')
    expect(a.disk.state.pending).toEqual({})
    await b.run()
    expect(b.lines()).toEqual([entry()])
  })
  it('does not go by the old number after signing in either', async () => {
    const { a } = await pair()
    await a.sync.signOut()
    server.users.set(PHONE, { password: PASSWORD, account: WITHOUT_NUMBER })
    await expect(a.sync.signIn(PHONE, PASSWORD)).resolves.toBe('ok')
    expect(a.sync.account.value?.phone).toBe('')
    expect(a.disk.state.phone).toBe('')
  })
  it.each(['signed out', 'offline'])('is not mistaken for one that is only %s: its number stays', async (how) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { a } = await pair()
    if (how === 'offline') a.net.offline = true
    else a.disk.session = null
    await a.run()
    expect(a.sync.account.value?.phone).toBe(PHONE)
    expect(a.disk.state.phone).toBe(PHONE)
    vi.mocked(console.error).mockRestore()
  })
})

describe('a shop that was erased and created again under the same phone number', () => {
  const AGAIN: Account = { id: 'acc-again', phone: PHONE }
  const old = entry({ id: 'old' })
  const shared = entry({ id: 'shared', amount: 1 })

  /** A device holding the book of the erased account, signed out; the new account has `theirs`. */
  const heldBook = async (theirs: Entry[] = []) => {
    const a = device(server)
    await a.sync.signUp(PHONE, PASSWORD)
    a.store.updateSettings({ shopName: 'Cô Ba' })
    a.write(old)
    a.write(shared)
    await a.run()
    expect(a.sync.pendingCount.value).toBe(0)
    await a.sync.signOut()
    server.users.set(PHONE, { password: PASSWORD, account: AGAIN })
    for (const line of theirs) server.apply(AGAIN.id, { id: line.id, entry: line })
    return a
  }

  it('L1 adds the book on the device to the new account, asking as for a first sign-in', async () => {
    const a = await heldBook()
    await expect(a.sync.signIn(PHONE, PASSWORD)).resolves.toBe('ok')
    await a.run()
    expect(a.confirm.mock.calls.map(([question]) => question)).toEqual(['join'])
    expect(a.lines()).toEqual([old, shared])
    expect(server.alive(PHONE)).toEqual([old, shared])
    expect(a.disk.state).toMatchObject({ accountId: AGAIN.id, phone: PHONE, pending: {} })
  })
  it('L1 joins it with what the new account already has, whose version of a shared line wins', async () => {
    const theirs = [entry({ id: 'new' }), entry({ id: 'shared', amount: 2 })]
    const a = await heldBook(theirs)
    await expect(a.sync.signIn(PHONE, PASSWORD)).resolves.toBe('ok')
    await a.run()
    const joined = [theirs[0]!, old, theirs[1]!]
    expect(a.lines()).toEqual(joined)
    expect(server.alive(PHONE)).toEqual(joined)
  })
  it('L1 keeps the shop details and sends them to the new account', async () => {
    const a = await heldBook()
    await a.sync.signIn(PHONE, PASSWORD)
    await a.run()
    expect(a.store.settings.shopName).toBe('Cô Ba')
    expect(server.bookOf(AGAIN.id).shop?.data).toMatchObject({ shopName: 'Cô Ba' })
  })
  it.each([false, true])(
    'L1 also keeps a line the erased account never received (discardUnsent %j)',
    async (discard) => {
      const a = await heldBook()
      const unsent = entry({ id: 'unsent' })
      a.write(unsent)
      await expect(a.sync.signIn(PHONE, PASSWORD, discard)).resolves.toBe('ok')
      await a.run()
      expect(a.lines()).toEqual([old, shared, unsent])
      expect(server.alive(PHONE)).toEqual([old, shared, unsent])
    },
  )
  it('L1 loses nothing when the person says no', async () => {
    const a = await heldBook()
    a.confirm.mockResolvedValue(false)
    await expect(a.sync.signIn(PHONE, PASSWORD)).resolves.toBe('declined')
    expect(a.lines()).toEqual([old, shared])
    expect(a.disk.session).toBeNull()
    expect(server.alive(PHONE)).toEqual([])
  })
  it('L1 loses nothing when the new account cannot be fetched', async () => {
    const a = await heldBook()
    a.net.remoteDown = true
    await expect(a.sync.signIn(PHONE, PASSWORD)).resolves.toBe('unreachable')
    expect(a.lines()).toEqual([old, shared])
    expect(a.disk.session).toBeNull()
  })
  it('L1 still asks to switch for another number', async () => {
    const a = await heldBook()
    const other: Account = { id: 'acc-other', phone: OTHER_PHONE }
    server.users.set(OTHER_PHONE, { password: PASSWORD, account: other })
    await expect(a.sync.signIn(OTHER_PHONE, PASSWORD)).resolves.toBe('ok')
    await a.run()
    expect(a.confirm.mock.calls.map(([question]) => question)).toEqual(['switch'])
    expect(a.lines()).toEqual([])
    expect(server.alive(OTHER_PHONE)).toEqual([])
  })
})

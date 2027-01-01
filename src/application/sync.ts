import { computed, ref, shallowRef, type Ref } from 'vue'
import { normalizePhone } from '../domain/account/account'
import { applyRemote, diffBook, joinBooks, latestUpdate, type BookChange, type Entry } from '../domain/revenue'
import {
  joinSharedSettings,
  normalizeSettings,
  sharedSettings,
  type Settings,
  type SharedSettings,
} from '../domain/settings/settings'
import {
  AccountLockedError,
  AuthError,
  type Account,
  type AuthGateway,
  type RemoteBook,
  type SyncState,
  type SyncStateRepository,
} from './ports'

/**
 * - none: this device's book belongs to no account; nothing leaves the device.
 * - signed-out: the book belongs to an account, and somebody has to sign in again before it is sent.
 * - syncing: talking to the account right now.
 * - synced: the account has everything this device has.
 * - waiting: something is still to be sent or fetched; it is tried again by itself.
 * - locked: an administrator locked the account. Everything still to be sent stays here; each run tries
 *   again, and it stays 'locked' meanwhile, so the screens do not flicker.
 */
export type SyncStatus = 'none' | 'signed-out' | 'syncing' | 'synced' | 'waiting' | 'locked'

/** The part of the store that keeping the book in step needs. */
export interface SyncBook {
  entries: Ref<Entry[]>
  settings: Settings
  onBookChanged(listener: (before: Entry[], after: Entry[]) => void): void
  onShopChanged(listener: () => void): void
  receiveEntries(next: Entry[]): boolean
  receiveShop(shop: SharedSettings): boolean
}

/**
 * A question only a person can answer before an account is joined.
 * - join: this device already has a book of its own; add it to the account?
 * - switch: this device holds another account's book; replace it with this account's?
 */
export type SyncQuestion = 'join' | 'switch'

export interface SyncDeps {
  book: SyncBook
  auth: AuthGateway
  remote: RemoteBook
  state: SyncStateRepository
  /** `previous` is the account whose book this device holds now, when there is one. */
  confirm(question: SyncQuestion, account: Account, previous: Account | null): Promise<boolean>
  /** How long to wait after a change before sending, in ms, so a burst of typing goes as one. */
  delay?: number
}

/**
 * - ok: this device now shows the account's book.
 * - declined: the person said no to joining or switching.
 * - unsent: this device holds another account's book with changes that account has not received.
 * - unreachable: the account's book could not be fetched.
 * - unsaved: this device could not store the account's book.
 */
export type EnterResult = 'ok' | 'declined' | 'unsent' | 'unreachable' | 'unsaved'

/**
 * Keeps this device's book in step with an account. The screens never wait for it: they write to the
 * device as before, and this sends the changes along and brings the other devices' changes in.
 */
export function createSync(deps: SyncDeps) {
  const { book, auth, remote } = deps
  const state = shallowRef<SyncState>(deps.state.load())
  const status = ref<SyncStatus>(state.value.accountId ? 'signed-out' : 'none')

  /** The account this device's book belongs to, signed in or not. */
  const account = computed<Account | null>(() =>
    state.value.accountId ? { id: state.value.accountId, phone: state.value.phone } : null,
  )
  /** How many changes made here the account has not received yet. */
  const pendingCount = computed(() => Object.keys(state.value.pending).length + (state.value.shopDirty ? 1 : 0))

  function remember(next: SyncState): void {
    state.value = next
    try {
      deps.state.save(next)
    } catch (error) {
      console.error('Không ghi nhớ được việc còn phải gửi', error)
    }
  }

  // ----- Changes a person makes on this device -----

  let shopEdits = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  function schedule(): void {
    clearTimeout(timer)
    timer = setTimeout(() => void run(), deps.delay ?? 2000)
  }

  book.onBookChanged((before, after) => {
    if (!state.value.accountId) return
    const changes = diffBook(before, after)
    if (changes.length === 0) return
    const pending = { ...state.value.pending }
    for (const change of changes) pending[change.id] = change
    remember({ ...state.value, pending })
    schedule()
  })

  book.onShopChanged(() => {
    if (!state.value.accountId) return
    shopEdits += 1
    remember({ ...state.value, shopDirty: true })
    schedule()
  })

  // ----- Sending and fetching -----

  let running: Promise<void> | null = null
  let again = false

  /** Sends what is waiting and fetches what is new. Safe to call at any time, as often as wanted. */
  function run(): Promise<void> {
    if (!state.value.accountId) return Promise.resolve()
    if (running) {
      again = true
      return running
    }
    running = (async () => {
      do {
        again = false
        await once()
      } while (again && status.value !== 'signed-out')
    })().finally(() => (running = null))
    return running
  }

  async function once(): Promise<void> {
    const accountId = state.value.accountId
    if (!accountId) return
    try {
      const who = await auth.current()
      if (state.value.accountId !== accountId) return
      if (!who || who.id !== accountId) {
        status.value = 'signed-out'
        return
      }
      if (status.value !== 'locked') status.value = 'syncing'

      const sent = Object.values(state.value.pending)
      if (sent.length > 0) {
        await remote.pushEntries(sent)
        if (state.value.accountId !== accountId) return
        // A line changed again while it was being sent stays waiting.
        const pending = { ...state.value.pending }
        for (const change of sent) if (pending[change.id] === change) delete pending[change.id]
        remember({ ...state.value, pending })
      }

      const rows = await remote.pullEntries(state.value.cursor)
      if (state.value.accountId !== accountId) return
      if (rows.length > 0) {
        const next = applyRemote(book.entries.value, rows, new Set(Object.keys(state.value.pending)))
        if (diffBook(book.entries.value, next).length > 0 && !book.receiveEntries(next)) {
          throw new Error('Không ghi được sổ nhận về vào máy này.')
        }
        // Only after the lines are safely on this device.
        remember({ ...state.value, cursor: latestUpdate(rows, state.value.cursor) })
      }

      if (state.value.shopDirty) {
        const edits = shopEdits
        const updatedAt = await remote.pushShop(sharedSettings(book.settings))
        if (state.value.accountId !== accountId) return
        remember({ ...state.value, shopDirty: shopEdits !== edits, shopUpdatedAt: updatedAt })
      } else {
        const shop = await remote.pullShop()
        if (state.value.accountId !== accountId) return
        if (shop && shop.updatedAt !== state.value.shopUpdatedAt && !state.value.shopDirty) {
          if (!book.receiveShop(sharedSettings(normalizeSettings(shop.data)))) {
            throw new Error('Không ghi được thông tin cửa hàng nhận về vào máy này.')
          }
          remember({ ...state.value, shopUpdatedAt: shop.updatedAt })
        }
      }

      status.value = pendingCount.value > 0 ? 'waiting' : 'synced'
      if (pendingCount.value > 0) again = true
    } catch (error) {
      console.error('Chưa cất được sổ lên mạng', error)
      const locked = error instanceof AccountLockedError || (error instanceof AuthError && error.problem === 'locked')
      if (state.value.accountId === accountId) status.value = locked ? 'locked' : 'waiting'
    }
  }

  // ----- Joining an account -----

  const leave = () => auth.signOut().catch((error: unknown) => console.error(error))

  /**
   * Sets this device up for `who`, who has just proved who they are. Whenever the answer is not
   * 'ok', the book on this device is exactly as it was and nobody is signed in.
   */
  async function enter(who: Account, discardUnsent: boolean): Promise<EnterResult> {
    const current = state.value
    if (current.accountId === who.id) {
      await run()
      return 'ok'
    }

    const previous = account.value
    const hasBook = book.entries.value.length > 0
    if (previous && pendingCount.value > 0 && !discardUnsent) {
      // Another account's changes are still waiting here; replacing the book would lose them for good.
      await leave()
      return 'unsent'
    }
    const question: SyncQuestion | null = previous ? (hasBook && !discardUnsent ? 'switch' : null) : hasBook ? 'join' : null
    if (question && !(await deps.confirm(question, who, previous))) {
      await leave()
      return 'declined'
    }

    let rows, shop
    try {
      rows = await remote.pullEntries(null)
      shop = await remote.pullShop()
    } catch (error) {
      console.error(error)
      await leave()
      return 'unreachable'
    }

    const before = { entries: book.entries.value, shop: sharedSettings(book.settings) }
    let entries: Entry[]
    let details: SharedSettings
    const pending: Record<string, BookChange> = {}
    if (previous) {
      entries = applyRemote([], rows, new Set())
      details = sharedSettings(normalizeSettings(shop?.data ?? null))
    } else {
      const joined = joinBooks(book.entries.value, rows)
      entries = joined.entries
      for (const entry of joined.toSend) pending[entry.id] = { id: entry.id, entry }
      details = joinSharedSettings(book.settings, shop?.data ?? null)
    }
    if (!book.receiveEntries(entries) || !book.receiveShop(details)) {
      // The device is full. Put back whatever did get written, so the two halves still belong together.
      book.receiveEntries(before.entries)
      book.receiveShop(before.shop)
      await leave()
      return 'unsaved'
    }

    clearTimeout(timer)
    shopEdits += 1
    remember({
      accountId: who.id,
      phone: who.phone,
      pending,
      cursor: latestUpdate(rows, null),
      // A device that joins sends the joined details; one that switches only fills an empty account.
      shopDirty: !previous || shop === null,
      shopUpdatedAt: shop?.updatedAt ?? null,
    })
    await run()
    return 'ok'
  }

  /**
   * Creates the account and joins it. Throws AuthError when the account cannot be created; once it
   * returns, the account exists whatever the answer is.
   */
  async function signUp(phone: string, password: string): Promise<EnterResult> {
    return enter(await auth.signUp(normalizePhone(phone), password), false)
  }

  /**
   * Throws AuthError when the phone number or password is wrong, or the account cannot be reached.
   * `discardUnsent` is a person's explicit word that another account's unsent changes may go.
   */
  async function signIn(phone: string, password: string, discardUnsent = false): Promise<EnterResult> {
    return enter(await auth.signIn(normalizePhone(phone), password), discardUnsent)
  }

  /**
   * Signs out. The book stays on this device and keeps working; what was still waiting is sent
   * when the same account signs in again.
   */
  async function signOut(): Promise<void> {
    clearTimeout(timer)
    await auth.signOut()
    if (state.value.accountId) status.value = 'signed-out'
  }

  return { account, status, pendingCount, run, signUp, signIn, signOut }
}

export type Sync = ReturnType<typeof createSync>

// What the admin function does, apart from Deno and Supabase, so it can be tested anywhere.
// The rules for a phone number and a password are the app's own.
import {
  accountEmail,
  confirmsDelete,
  isGuessablePassword,
  isPassword,
  isPhone,
  normalizePhone,
  phoneOfAccountEmail,
} from '../../../src/domain/account/account.ts'
import type { AdminRefusal, ShopLimits, ShopList, ShopSummary } from '../../../src/domain/account/shops.ts'

/**
 * Copied from what the database itself enforces per shop; change them together.
 * - lines: enforce_shop_quota() in supabase/migrations/20270101170000_shop_quota.sql, and limit_entries_write() in
 *   supabase/migrations/20270101180000_write_limits.sql.
 * - noteBytes: enforce_shop_quota() and enforce_shop_note_quota() in 20270101170000_shop_quota.sql.
 */
export const SHOP_LIMITS: ShopLimits = { lines: 30_000, noteBytes: 5 * 1024 * 1024 }

/** The database size Supabase's free plan allows. On another plan, this is the only number to change. */
const DATABASE_LIMIT_BYTES = 500 * 1024 * 1024

export interface AuthUser {
  id: string
  email: string
  /** The phone number the account was created for, kept where its owner cannot change it; null when there is none. */
  phone: string | null
  createdAt: string
  lastSignInAt: string | null
  bannedUntil: string | null
}

export interface ShopStats {
  shopId: string
  shopName: string
  /** Without the removed lines. */
  entryCount: number
  /** With the removed lines, as the quota counts them. */
  lineCount: number
  noteBytes: number
  lastSyncedAt: string | null
}

/** Everything the commands need from outside. Methods throw when the service fails. */
export interface AdminDeps {
  isAdmin(userId: string): Promise<boolean>
  adminIds(): Promise<string[]>
  /** One page of all accounts, shops and administrators, counted from 1; empty after the last one. */
  listUsers(page: number): Promise<AuthUser[]>
  findUser(id: string): Promise<AuthUser | null>
  /** Creates a confirmed account and keeps its phone number on it; 'taken' when the phone number has one already. */
  createUser(phone: string, password: string): Promise<{ id: string } | 'taken' | 'bad-password'>
  setPassword(id: string, password: string): Promise<'ok' | 'bad-password'>
  /**
   * Moves an account to a phone number: the address it signs in with and the number kept on it, all or nothing.
   * 'taken' when the address is in use.
   */
  setPhone(id: string, phone: string): Promise<'ok' | 'taken'>
  setLocked(id: string, locked: boolean): Promise<void>
  /** Erases the account and everything it keeps, for good. */
  deleteUser(id: string): Promise<void>
  stats(): Promise<ShopStats[]>
  databaseBytes(): Promise<number>
  now(): number
}

export interface Reply {
  status: number
  body: { error: AdminRefusal } | ShopList | { id: string; phone: string } | { ok: true }
}

const STATUS: Record<AdminRefusal, number> = {
  'signed-out': 401,
  'not-admin': 403,
  'bad-phone': 400,
  'bad-password': 400,
  'guessable-password': 400,
  taken: 409,
  'same-phone': 400,
  'phone-mismatch': 400,
  'not-found': 404,
  'not-a-shop': 422,
  'bad-request': 400,
}

export const refuse = (error: AdminRefusal): Reply => ({ status: STATUS[error], body: { error } })

const done: Reply = { status: 200, body: { ok: true } }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function passwordProblem(password: string, phone: string): AdminRefusal | null {
  if (!isPassword(password)) return 'bad-password'
  return isGuessablePassword(password, phone) ? 'guessable-password' : null
}

/** The number the account was created for. The address only stands in for accounts that have no number kept on them. */
const phoneOf = (user: AuthUser): string => user.phone ?? phoneOfAccountEmail(user.email) ?? ''

/** Every account, or the pages before the one that failed: with a part of the list, those shops can still be managed. */
async function allUsers(deps: AdminDeps): Promise<{ users: AuthUser[]; incomplete: boolean }> {
  const users: AuthUser[] = []
  for (let page = 1; ; page += 1) {
    try {
      const more = await deps.listUsers(page)
      // Until an empty page: the service may hand out fewer than asked for.
      if (more.length === 0) return { users, incomplete: false }
      users.push(...more)
    } catch (error) {
      if (page === 1) throw error
      console.error(error)
      return { users, incomplete: true }
    }
  }
}

/**
 * Whether an account other than `exceptId`, shop or administrator, holds the number: as the address it signs in
 * with, or kept on it, since an account whose address was changed still holds its number. Throws when that
 * cannot be told.
 */
async function isPhoneTaken(deps: AdminDeps, phone: string, exceptId?: string): Promise<boolean> {
  const { users, incomplete } = await allUsers(deps)
  const email = accountEmail(phone)
  if (users.some((user) => user.id !== exceptId && (user.email === email || phoneOf(user) === phone))) return true
  if (incomplete) throw new Error('Cannot tell whether the phone number is free: some accounts could not be read.')
  return false
}

/** The answer, or null when asking failed: the list is needed without it too, to lock an account. */
const orNull = <T>(asked: Promise<T>): Promise<T | null> =>
  asked.catch((error: unknown) => {
    console.error(error)
    return null
  })

/** Every account that is not an administrator is a shop, whatever its address is, so none can hide from this list. */
async function list(deps: AdminDeps): Promise<Reply> {
  const [{ users, incomplete }, adminIds, stats, bytes] = await Promise.all([
    allUsers(deps),
    deps.adminIds(),
    orNull(deps.stats()),
    orNull(deps.databaseBytes()),
  ])
  const admins = new Set(adminIds)
  const byShop = new Map(stats?.map((line) => [line.shopId, line]))
  const shops = users.flatMap((user): ShopSummary[] => {
    if (admins.has(user.id)) return []
    const line = byShop.get(user.id)
    return [
      {
        id: user.id,
        phone: phoneOf(user),
        mismatch: user.phone !== null && user.email !== accountEmail(user.phone),
        shopName: line?.shopName ?? '',
        createdAt: user.createdAt,
        lastSignInAt: user.lastSignInAt,
        locked: user.bannedUntil !== null && Date.parse(user.bannedUntil) > deps.now(),
        entryCount: stats === null ? null : (line?.entryCount ?? 0),
        lineCount: stats === null ? null : (line?.lineCount ?? 0),
        noteBytes: stats === null ? null : (line?.noteBytes ?? 0),
        lastSyncedAt: line?.lastSyncedAt ?? null,
      },
    ]
  })
  const usage = bytes === null ? null : { bytes, limitBytes: DATABASE_LIMIT_BYTES }
  return { status: 200, body: { shops, limits: SHOP_LIMITS, usage, incomplete, statsFailed: stats === null } }
}

async function create(deps: AdminDeps, command: Record<string, unknown>): Promise<Reply> {
  const { phone: typed, password } = command
  if (typeof typed !== 'string' || !isPhone(typed)) return refuse('bad-phone')
  if (typeof password !== 'string') return refuse('bad-password')
  const phone = normalizePhone(typed)
  const problem = passwordProblem(password, phone)
  if (problem) return refuse(problem)
  if (await isPhoneTaken(deps, phone)) return refuse('taken')
  const made = await deps.createUser(phone, password)
  return typeof made === 'string' ? refuse(made) : { status: 200, body: { id: made.id, phone } }
}

/** The shop an id stands for: any account but an administrator's, which is never touched from here. */
async function shopOf(
  deps: AdminDeps,
  id: unknown,
): Promise<{ id: string; phone: string; email: string } | AdminRefusal> {
  if (typeof id !== 'string' || !UUID.test(id)) return 'not-found'
  const user = await deps.findUser(id)
  if (!user) return 'not-found'
  if (await deps.isAdmin(user.id)) return 'not-a-shop'
  return { id: user.id, phone: phoneOf(user), email: user.email }
}

async function changePhone(deps: AdminDeps, command: Record<string, unknown>): Promise<Reply> {
  const shop = await shopOf(deps, command.id)
  if (typeof shop === 'string') return refuse(shop)
  if (typeof command.phone !== 'string' || !isPhone(command.phone)) return refuse('bad-phone')
  const phone = normalizePhone(command.phone)
  // With another address, the shop cannot sign in with its own number: giving it again repairs that.
  if (phone === shop.phone && shop.email === accountEmail(phone)) return refuse('same-phone')
  // Looked up first: the auth service has no clear answer for a used address here.
  if (await isPhoneTaken(deps, phone, shop.id)) return refuse('taken')
  const result = await deps.setPhone(shop.id, phone)
  return result === 'ok' ? { status: 200, body: { id: shop.id, phone } } : refuse(result)
}

/** Carries out one command. `callerId` is who the caller proved to be, or null. */
export async function handleAdmin(deps: AdminDeps, callerId: string | null, command: unknown): Promise<Reply> {
  if (callerId === null) return refuse('signed-out')
  if (!(await deps.isAdmin(callerId))) return refuse('not-admin')
  if (typeof command !== 'object' || command === null) return refuse('bad-request')
  const fields = command as Record<string, unknown>

  switch (fields.action) {
    case 'list':
      return list(deps)
    case 'create':
      return create(deps, fields)
    case 'changePhone':
      return changePhone(deps, fields)
    case 'delete': {
      const shop = await shopOf(deps, fields.id)
      if (typeof shop === 'string') return refuse(shop)
      if (typeof fields.phone !== 'string' || !confirmsDelete(shop, fields.phone)) return refuse('phone-mismatch')
      await deps.deleteUser(shop.id)
      return done
    }
    case 'resetPassword': {
      const shop = await shopOf(deps, fields.id)
      if (typeof shop === 'string') return refuse(shop)
      if (typeof fields.password !== 'string') return refuse('bad-password')
      const problem = passwordProblem(fields.password, shop.phone)
      if (problem) return refuse(problem)
      const result = await deps.setPassword(shop.id, fields.password)
      return result === 'ok' ? done : refuse(result)
    }
    case 'lock':
    case 'unlock': {
      const shop = await shopOf(deps, fields.id)
      if (typeof shop === 'string') return refuse(shop)
      await deps.setLocked(shop.id, fields.action === 'lock')
      return done
    }
    default:
      return refuse('bad-request')
  }
}

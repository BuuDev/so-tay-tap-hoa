// What the admin page asks of Supabase and how it reads the answers, with a stand-in for the client. No network.
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminError } from '../../application/ports'
import { connectSupabaseAdmin } from './admin'

const client = vi.hoisted(() => ({
  auth: { getSession: vi.fn(), signInWithPassword: vi.fn(), updateUser: vi.fn(), signOut: vi.fn() },
  functions: { invoke: vi.fn() },
}))
vi.mock('@supabase/supabase-js', async (original) => ({
  ...(await original<typeof import('@supabase/supabase-js')>()),
  createClient: () => client,
}))

const EMAIL = 'quantri@example.com'
const CURRENT = 'mat-khau-cu-1'
const NEXT = 'mat-khau-moi-2'
const OFFLINE = { name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' }
const BROKEN = { name: 'AuthApiError', status: 500, code: 'unexpected_failure', message: 'Unexpected failure' }
const refusedWith = (code: string, status = 422) => ({ name: 'AuthApiError', status, code, message: code })

const gateway = () => connectSupabaseAdmin('http://localhost', 'anon')

beforeEach(() => {
  vi.resetAllMocks()
  client.auth.getSession.mockResolvedValue({ data: { session: { user: { email: EMAIL } } }, error: null })
  client.auth.signInWithPassword.mockResolvedValue({ data: {}, error: null })
  client.auth.updateUser.mockResolvedValue({ data: {}, error: null })
})

describe("changing the administrator's own password", () => {
  const change = () => gateway().changePassword(CURRENT, NEXT)

  it('proves the current password first, then sets the new one', async () => {
    await expect(change()).resolves.toBe('ok')
    expect(client.auth.signInWithPassword.mock.calls).toEqual([[{ email: EMAIL, password: CURRENT }]])
    expect(client.auth.updateUser.mock.calls).toEqual([[{ password: NEXT }]])
    expect(client.auth.signInWithPassword.mock.invocationCallOrder[0]).toBeLessThan(
      client.auth.updateUser.mock.invocationCallOrder[0]!,
    )
  })
  it('says wrong-current and changes nothing when the current password is wrong', async () => {
    client.auth.signInWithPassword.mockResolvedValue({ data: {}, error: refusedWith('invalid_credentials', 400) })
    await expect(change()).resolves.toBe('wrong-current')
    expect(client.auth.updateUser).not.toHaveBeenCalled()
    expect(client.auth.signOut).not.toHaveBeenCalled()
  })
  it.each([
    ['same_password', 'same-password'],
    ['weak_password', 'bad-password'],
  ])('reads the refusal %s as %s', async (code, answer) => {
    client.auth.updateUser.mockResolvedValue({ data: {}, error: refusedWith(code) })
    await expect(change()).resolves.toBe(answer)
  })
  it.each(['getSession', 'signInWithPassword', 'updateUser'] as const)(
    'says network when %s gets no answer',
    async (call) => {
      client.auth[call].mockResolvedValue({ data: { session: null }, error: OFFLINE })
      await expect(change()).resolves.toBe('network')
      if (call !== 'updateUser') expect(client.auth.updateUser).not.toHaveBeenCalled()
    },
  )
  it.each(['getSession', 'signInWithPassword', 'updateUser'] as const)(
    'throws AdminError when %s fails for an unknown reason',
    async (call) => {
      client.auth[call].mockResolvedValue({ data: { session: null }, error: BROKEN })
      const thrown: unknown = await change().catch((error: unknown) => error)
      expect(thrown).toBeInstanceOf(AdminError)
      expect(thrown).toMatchObject({ problem: 'other' })
      if (call !== 'updateUser') expect(client.auth.updateUser).not.toHaveBeenCalled()
    },
  )
  it('throws signed-out when nobody is signed in any more', async () => {
    client.auth.getSession.mockResolvedValue({ data: { session: null }, error: null })
    await expect(change()).rejects.toMatchObject({ problem: 'signed-out' })
    expect(client.auth.updateUser).not.toHaveBeenCalled()
  })
})

describe('commands sent to the admin function', () => {
  it('changePhone sends the id and the number, and gives back the one the function kept', async () => {
    client.functions.invoke.mockResolvedValue({ data: { id: 'shop-1', phone: '0987000111' }, error: null })
    await expect(gateway().changePhone('shop-1', '+84 987 000 111')).resolves.toBe('0987000111')
    expect(client.functions.invoke.mock.calls).toEqual([
      ['admin', { body: { action: 'changePhone', id: 'shop-1', phone: '+84 987 000 111' } }],
    ])
  })
  it('deleteShop sends what was typed as the phone number', async () => {
    client.functions.invoke.mockResolvedValue({ data: { ok: true }, error: null })
    await gateway().deleteShop('shop-1', '0912 345 678')
    expect(client.functions.invoke.mock.calls).toEqual([
      ['admin', { body: { action: 'delete', id: 'shop-1', phone: '0912 345 678' } }],
    ])
  })

  const refusal = (error: string, status: number) =>
    new FunctionsHttpError(new Response(JSON.stringify({ error }), { status }))
  it.each([
    ['changePhone', 'same-phone', 400],
    ['changePhone', 'taken', 409],
    ['deleteShop', 'phone-mismatch', 400],
    ['deleteShop', 'not-a-shop', 422],
  ] as const)('%s throws AdminError %s when the function refuses so', async (call, code, status) => {
    client.functions.invoke.mockResolvedValue({ data: null, error: refusal(code, status) })
    const thrown: unknown = await gateway()
      [call]('shop-1', '0912345678')
      .catch((error: unknown) => error)
    expect(thrown).toBeInstanceOf(AdminError)
    expect(thrown).toMatchObject({ problem: code })
  })
  it.each(['changePhone', 'deleteShop'] as const)('%s throws network when there is no answer', async (call) => {
    client.functions.invoke.mockResolvedValue({ data: null, error: new FunctionsFetchError(new Error('offline')) })
    await expect(gateway()[call]('shop-1', '0912345678')).rejects.toMatchObject({ problem: 'network' })
  })
})

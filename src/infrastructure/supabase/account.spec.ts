// How sign-in failures are told apart, with a stand-in for the Supabase client. No network.
import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { AuthError } from '../../application/ports'
import { accountEmail } from '../../domain/account/account'
import { supabaseAuth } from './account'

const refusing = (error: { name: string; status: number; code?: string; message: string }) =>
  supabaseAuth({
    auth: { signInWithPassword: async () => ({ data: { user: null, session: null }, error }) },
  } as unknown as SupabaseClient)

const problemOf = async (error: Parameters<typeof refusing>[0]) => {
  const thrown: unknown = await refusing(error)
    .signIn('0912345678', 'mat-khau-1')
    .catch((e: unknown) => e)
  expect(thrown).toBeInstanceOf(AuthError)
  return (thrown as AuthError).problem
}

describe('signing in to an account', () => {
  it('R9 says locked when the account is banned', async () => {
    const error = { name: 'AuthApiError', status: 400, code: 'user_banned', message: 'User is banned' }
    expect(await problemOf(error)).toBe('locked')
  })
  it('R9 still says wrong for a wrong password', async () => {
    const error = {
      name: 'AuthApiError',
      status: 400,
      code: 'invalid_credentials',
      message: 'Invalid login credentials',
    }
    expect(await problemOf(error)).toBe('wrong')
  })
  it('R9 still says other for a failure it does not know', async () => {
    const error = { name: 'AuthApiError', status: 500, code: 'unexpected_failure', message: 'Unexpected failure' }
    expect(await problemOf(error)).toBe('other')
  })
})

describe('finding out who is signed in', () => {
  const currentWith = (error: { name: string; status: number; code?: string; message: string }) =>
    supabaseAuth({
      auth: { getSession: async () => ({ data: { session: null }, error }) },
    } as unknown as SupabaseClient).current()

  it('N10 says locked when the account is banned', async () => {
    const error = { name: 'AuthApiError', status: 400, code: 'user_banned', message: 'User is banned' }
    await expect(currentWith(error)).rejects.toBeInstanceOf(AuthError)
    await expect(currentWith(error)).rejects.toMatchObject({ problem: 'locked' })
  })
  it('N10 still says network when the server cannot be reached', async () => {
    const error = { name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' }
    await expect(currentWith(error)).rejects.toMatchObject({ problem: 'network' })
  })
})

describe('which phone number an account shows', () => {
  const KEPT = '0987000111'
  const OWN = '0912345678'
  const ADDRESS = '0900000009'
  /** The two ways the app learns who is signed in, for an account with these copies of its number. */
  const phones = async (app: unknown, own: unknown, email: string | undefined = accountEmail(ADDRESS)) => {
    const user = {
      id: 'x',
      email,
      app_metadata: { provider: 'email', phone: app },
      user_metadata: { phone: own },
    }
    const auth = supabaseAuth({
      auth: {
        getSession: async () => ({ data: { session: { user } }, error: null }),
        signInWithPassword: async () => ({ data: { user, session: { user } }, error: null }),
      },
    } as unknown as SupabaseClient)
    return [(await auth.current())?.phone, (await auth.signIn(ADDRESS, 'mat-khau-1')).phone]
  }

  it('L2 the one the administrator gave, over the one the shop can change', async () => {
    expect(await phones(KEPT, OWN)).toEqual([KEPT, KEPT])
  })
  it('L2 the one the administrator gave when the shop has erased its own copy', async () => {
    expect(await phones(KEPT, undefined)).toEqual([KEPT, KEPT])
  })
  it('L2 the one in user_metadata when the administrator gave none', async () => {
    expect(await phones(undefined, OWN)).toEqual([OWN, OWN])
  })
  it('the one in the address when no copy is kept', async () => {
    expect(await phones(undefined, undefined)).toEqual([ADDRESS, ADDRESS])
  })

  it.each(['0912 345 678', '0912.345.678', '+84 912-345-678', '+84912345678', '84912345678'])(
    'in the one form accounts are kept under when a copy is written "%s"',
    async (written) => {
      expect(await phones(written, KEPT)).toEqual([OWN, OWN])
      expect(await phones(undefined, written)).toEqual([OWN, OWN])
    },
  )
  it.each(['0912345678@gmail.com', '0912345678@sodoanhthu.invalid', `${accountEmail(OWN)}.vn`, '0912345678', ''])(
    'none when no copy is kept and the address is "%s", not one of this app',
    async (email) => {
      expect(await phones(undefined, undefined, email)).toEqual(['', ''])
    },
  )

  // 10 digits starting with 0; anything else is no phone number.
  const NOT_PHONES = ['abc', '12345', '091234567', '09123456789', '1912345678', '']
  it.each(NOT_PHONES)('none when the address starts with "%s" and no copy is kept', async (name) => {
    expect(await phones(undefined, undefined, accountEmail(name))).toEqual(['', ''])
  })
  it.each(NOT_PHONES)('the one of the shop when the administrator\'s copy is "%s"', async (kept) => {
    expect(await phones(kept, OWN)).toEqual([OWN, OWN])
  })
  it.each(NOT_PHONES)('the one in the address when both copies are "%s"', async (kept) => {
    expect(await phones(kept, kept)).toEqual([ADDRESS, ADDRESS])
  })
  it('none when neither the copies nor the address hold one', async () => {
    expect(await phones('abc', '12345', accountEmail('abc'))).toEqual(['', ''])
  })
})

// How sign-in failures are told apart, with a stand-in for the Supabase client. No network.
import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { AuthError } from '../../application/ports'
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
    const error = { name: 'AuthApiError', status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' }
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

import {
  createClient,
  FunctionsFetchError,
  FunctionsHttpError,
  type AuthError as SupabaseAuthError,
} from '@supabase/supabase-js'
import { AdminError, type AdminGateway } from '../../application/ports'
import { ADMIN_REFUSALS, type ShopList } from '../../domain/account/shops'

function signInProblem(error: SupabaseAuthError): AdminError {
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return new AdminError('network', error)
  if (error.code === 'invalid_credentials') return new AdminError('wrong', error)
  return new AdminError('other', error)
}

async function callProblem(error: unknown): Promise<AdminError> {
  if (error instanceof FunctionsFetchError) return new AdminError('network', error)
  if (!(error instanceof FunctionsHttpError)) return new AdminError('other', error)
  const response = error.context as Response
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null
  const refusal = ADMIN_REFUSALS.find((code) => code === body?.error)
  // Supabase itself turns away an expired pass before the function runs, in words of its own.
  return new AdminError(refusal ?? (response.status === 401 ? 'signed-out' : 'other'), error)
}

/** Managing accounts through the `admin` function, which alone holds the secret key. `anonKey` is the public key. */
export function connectSupabaseAdmin(url: string, anonKey: string): AdminGateway {
  // A key of its own: the shop's app may be open in this same browser, signed in to a shop's account.
  const client = createClient(url, anonKey, { auth: { storageKey: 'so-doanh-thu-admin' } })

  async function call<T>(command: Record<string, unknown>): Promise<T> {
    const { data, error } = await client.functions.invoke<T>('admin', { body: command })
    if (error) throw await callProblem(error)
    return data as T
  }

  return {
    async current() {
      const { data, error } = await client.auth.getSession()
      if (error) throw signInProblem(error)
      return data.session ? (data.session.user.email ?? '') : null
    },
    async signIn(email, password) {
      const { error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw signInProblem(error)
    },
    async signOut() {
      const { error } = await client.auth.signOut({ scope: 'local' })
      // The session is forgotten in this browser before the network is asked, so being offline is not a failure.
      if (error && signInProblem(error).problem !== 'network') throw signInProblem(error)
    },
    listShops: () => call<ShopList>({ action: 'list' }),
    createShop: async (phone, password) => (await call<{ phone: string }>({ action: 'create', phone, password })).phone,
    async resetPassword(id, password) {
      await call({ action: 'resetPassword', id, password })
    },
    async setLocked(id, locked) {
      await call({ action: locked ? 'lock' : 'unlock', id })
    },
  }
}

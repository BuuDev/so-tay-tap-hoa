import {
  createClient,
  FunctionsFetchError,
  FunctionsHttpError,
  type AuthError as SupabaseAuthError,
  type SupabaseClient,
} from '@supabase/supabase-js'
import { AdminError, type AdminGateway, type PasswordChange } from '../../application/ports'
import { ADMIN_REFUSALS, type ShopList } from '../../domain/account/shops'

function signInProblem(error: SupabaseAuthError): AdminError {
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return new AdminError('network', error)
  if (error.code === 'invalid_credentials') return new AdminError('wrong', error)
  return new AdminError('other', error)
}

/** No answer is an ordinary outcome of changing a password; anything else unexpected is thrown. */
function networkOrThrow(error: SupabaseAuthError): 'network' {
  const problem = signInProblem(error)
  if (problem.problem === 'network') return 'network'
  throw problem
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

/** Managing accounts through the `admin` function, which alone holds the secret key. */
export class SupabaseAdmin implements AdminGateway {
  constructor(private readonly client: SupabaseClient) {}

  async current(): Promise<string | null> {
    const { data, error } = await this.client.auth.getSession()
    if (error) throw signInProblem(error)
    return data.session ? (data.session.user.email ?? '') : null
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await this.client.auth.signInWithPassword({ email, password })
    if (error) throw signInProblem(error)
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut({ scope: 'local' })
    // The session is forgotten in this browser before the network is asked, so being offline is not a failure.
    if (error && signInProblem(error).problem !== 'network') throw signInProblem(error)
  }

  listShops(): Promise<ShopList> {
    return this.call<ShopList>({ action: 'list' })
  }

  async createShop(phone: string, password: string): Promise<string> {
    return (await this.call<{ phone: string }>({ action: 'create', phone, password })).phone
  }

  async resetPassword(id: string, password: string): Promise<void> {
    await this.call({ action: 'resetPassword', id, password })
  }

  async setLocked(id: string, locked: boolean): Promise<void> {
    await this.call({ action: locked ? 'lock' : 'unlock', id })
  }

  async changePhone(id: string, phone: string): Promise<string> {
    return (await this.call<{ phone: string }>({ action: 'changePhone', id, phone })).phone
  }

  async deleteShop(id: string, confirmation: string): Promise<void> {
    await this.call({ action: 'delete', id, phone: confirmation })
  }

  async changePassword(current: string, next: string): Promise<PasswordChange> {
    const { data, error } = await this.client.auth.getSession()
    if (error) return networkOrThrow(error)
    const email = data.session?.user.email
    if (!email) throw new AdminError('signed-out')

    // An open page is not proof of who sits at it. A wrong password here leaves the present visit as it is.
    const proof = await this.client.auth.signInWithPassword({ email, password: current })
    if (proof.error) {
      return signInProblem(proof.error).problem === 'wrong' ? 'wrong-current' : networkOrThrow(proof.error)
    }

    const changed = await this.client.auth.updateUser({ password: next })
    if (!changed.error) return 'ok'
    if (changed.error.code === 'same_password') return 'same-password'
    if (changed.error.code === 'weak_password') return 'bad-password'
    return networkOrThrow(changed.error)
  }

  private async call<T>(command: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.client.functions.invoke<T>('admin', { body: command })
    if (error) throw await callProblem(error)
    return data as T
  }
}

/** `anonKey` is the public key. */
export function connectSupabaseAdmin(url: string, anonKey: string): AdminGateway {
  // A key of its own: the shop's app may be open in this same browser, signed in to a shop's account.
  return new SupabaseAdmin(createClient(url, anonKey, { auth: { storageKey: 'so-doanh-thu-admin' } }))
}

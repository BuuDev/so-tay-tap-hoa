import type { AuthError as SupabaseAuthError, SupabaseClient, User } from '@supabase/supabase-js'
import { AuthError, type Account, type AuthGateway } from '../../application/ports'
import { accountEmail, isPhone, normalizePhone, phoneOfAccountEmail } from '../../domain/account/account'

// Supabase signs people in by email. Shops sign in by phone number, so each account gets an address
// made from its phone number that nobody ever sees and no mail is ever sent to.

/**
 * The administrator's copy first: the one in user_metadata can be changed by the shop, and is not kept up to date.
 * A copy that is no phone number is passed over; '' when no place holds one.
 */
function phoneOf(user: User): string {
  const copies: unknown[] = [user.app_metadata?.phone, user.user_metadata?.phone]
  for (const copy of copies) if (typeof copy === 'string' && isPhone(copy)) return normalizePhone(copy)
  return phoneOfAccountEmail(user.email ?? '') ?? ''
}

const toAccount = (user: User): Account => ({ id: user.id, phone: phoneOf(user) })

function problemOf(error: SupabaseAuthError): AuthError {
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return new AuthError('network', error)
  if (error.code === 'invalid_credentials') return new AuthError('wrong', error)
  if (error.code === 'user_already_exists' || error.code === 'email_exists') return new AuthError('taken', error)
  if (error.code === 'user_banned') return new AuthError('locked', error)
  return new AuthError('other', error)
}

export class SupabaseAuth implements AuthGateway {
  constructor(private readonly client: SupabaseClient) {}

  async current(): Promise<Account | null> {
    const { data, error } = await this.client.auth.getSession()
    if (error) throw new AuthError(error.code === 'user_banned' ? 'locked' : 'network', error)
    return data.session ? toAccount(data.session.user) : null
  }

  async signUp(phone: string, password: string): Promise<Account> {
    const { data, error } = await this.client.auth.signUp({
      email: accountEmail(phone),
      password,
      options: { data: { phone } },
    })
    if (error) throw problemOf(error)
    // No session means the address has to be confirmed, and it does not exist: an administrator creates accounts.
    if (!data.session || !data.user) throw new AuthError('other', 'Supabase: accounts are created by an administrator.')
    return toAccount(data.user)
  }

  async signIn(phone: string, password: string): Promise<Account> {
    const { data, error } = await this.client.auth.signInWithPassword({ email: accountEmail(phone), password })
    if (error) throw problemOf(error)
    return toAccount(data.user)
  }

  async signOut(): Promise<void> {
    // Only this device; the other devices of the shop stay signed in.
    const { error } = await this.client.auth.signOut({ scope: 'local' })
    // The session is forgotten on this device before the network is asked, so being offline is not a failure.
    if (error && problemOf(error).problem !== 'network') throw problemOf(error)
  }
}

export const supabaseAuth = (client: SupabaseClient): AuthGateway => new SupabaseAuth(client)

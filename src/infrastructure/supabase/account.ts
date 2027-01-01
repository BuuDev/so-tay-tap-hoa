import type { AuthError as SupabaseAuthError, SupabaseClient, User } from '@supabase/supabase-js'
import { AuthError, type Account, type AuthGateway } from '../../application/ports'
import { accountEmail } from '../../domain/account/account'

// Supabase signs people in by email. Shops sign in by phone number, so each account gets an address
// made from its phone number that nobody ever sees and no mail is ever sent to.

const toAccount = (user: User): Account => ({
  id: user.id,
  phone: typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : ((user.email ?? '').split('@')[0] ?? ''),
})

function problemOf(error: SupabaseAuthError): AuthError {
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return new AuthError('network', error)
  if (error.code === 'invalid_credentials') return new AuthError('wrong', error)
  if (error.code === 'user_already_exists' || error.code === 'email_exists') return new AuthError('taken', error)
  if (error.code === 'user_banned') return new AuthError('locked', error)
  return new AuthError('other', error)
}

export function supabaseAuth(client: SupabaseClient): AuthGateway {
  return {
    async current() {
      const { data, error } = await client.auth.getSession()
      if (error) throw new AuthError(error.code === 'user_banned' ? 'locked' : 'network', error)
      return data.session ? toAccount(data.session.user) : null
    },
    async signUp(phone, password) {
      const { data, error } = await client.auth.signUp({
        email: accountEmail(phone),
        password,
        options: { data: { phone } },
      })
      if (error) throw problemOf(error)
      // No session means the address has to be confirmed, and it does not exist: an administrator creates accounts.
      if (!data.session || !data.user) throw new AuthError('other', 'Supabase: accounts are created by an administrator.')
      return toAccount(data.user)
    },
    async signIn(phone, password) {
      const { data, error } = await client.auth.signInWithPassword({ email: accountEmail(phone), password })
      if (error) throw problemOf(error)
      return toAccount(data.user)
    },
    async signOut() {
      // Only this device; the other devices of the shop stay signed in.
      const { error } = await client.auth.signOut({ scope: 'local' })
      // The session is forgotten on this device before the network is asked, so being offline is not a failure.
      if (error && problemOf(error).problem !== 'network') throw problemOf(error)
    },
  }
}

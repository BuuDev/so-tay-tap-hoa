import { createClient } from '@supabase/supabase-js'
import type { AuthGateway, RemoteBook } from '../../application/ports'
import { supabaseAuth } from './account'
import { supabaseBook } from './book'

/** The only place the app talks to Supabase. `anonKey` is the public key; what a person may see is decided by the database. */
export function connectSupabase(url: string, anonKey: string): { auth: AuthGateway; remote: RemoteBook } {
  const client = createClient(url, anonKey)
  return { auth: supabaseAuth(client), remote: supabaseBook(client) }
}

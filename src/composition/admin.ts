import { createAdmin, type Admin } from '../application/admin'
import { easyPassword } from '../domain/account/easyPassword'
import { connectSupabaseAdmin } from '../infrastructure/supabase/admin'

export { AdminError, type AdminProblem } from '../application/ports'
export type { Admin } from '../application/admin'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Null when the page was built without an account service. */
export const admin: Admin | null = url && anonKey ? createAdmin(connectSupabaseAdmin(url, anonKey)) : null

export const newPassword = (): string => easyPassword((n) => crypto.getRandomValues(new Uint32Array(1))[0]! % n)

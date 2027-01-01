import { createAdmin, type Admin } from '../application/admin/shops'
import { easyPassword } from '../domain/account/easyPassword'
import { BrowserRandom } from '../infrastructure/browser/random'
import { connectSupabaseAdmin } from '../infrastructure/supabase/admin'

// The admin page. It must not import shop.ts: that would open the shop's book in the admin's browser.

export { AdminError, type AdminProblem, type PasswordChange } from '../application/ports'
export type { Admin } from '../application/admin/shops'
export { copyText } from '../infrastructure/browser/files'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Null when the page was built without an account service. */
export const admin: Admin | null = url && anonKey ? createAdmin(connectSupabaseAdmin(url, anonKey)) : null

const random = new BrowserRandom()

export const newPassword = (): string => easyPassword((n) => random.below(n))

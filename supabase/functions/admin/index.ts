// The only place that holds Supabase's secret key. Supabase puts it in the environment; it is never in the repo.
import { createClient, type User } from 'npm:@supabase/supabase-js@2.121.0'
import { corsHeaders } from 'npm:@supabase/supabase-js@2.121.0/cors'
import { accountEmail } from '../../../src/domain/account/account.ts'
import { handleAdmin, refuse, type AdminDeps, type AuthUser, type Reply } from './core.ts'

const service = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const PAGE = 1000
// Supabase has no "for good"; a hundred years is.
const LOCKED = '876000h'

const toAuthUser = (user: User): AuthUser => ({
  id: user.id,
  email: user.email ?? '',
  phone: typeof user.app_metadata?.phone === 'string' ? user.app_metadata.phone : null,
  createdAt: user.created_at,
  lastSignInAt: user.last_sign_in_at ?? null,
  bannedUntil: user.banned_until ?? null,
})

const deps: AdminDeps = {
  async isAdmin(userId) {
    const { data, error } = await service.from('admins').select('user_id').eq('user_id', userId).maybeSingle()
    if (error) throw error
    return data !== null
  },
  async adminIds() {
    const ids: string[] = []
    for (;;) {
      const { data, error } = await service
        .from('admins')
        .select('user_id')
        .order('user_id')
        .range(ids.length, ids.length + PAGE - 1)
      if (error) throw error
      if (data.length === 0) return ids
      ids.push(...data.map((row) => row.user_id as string))
    }
  },
  async listUsers(page) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage: PAGE })
    if (error) throw error
    return data.users.map(toAuthUser)
  },
  async findUser(id) {
    const { data, error } = await service.auth.admin.getUserById(id)
    if (error?.code === 'user_not_found' || error?.status === 404) return null
    if (error) throw error
    return toAuthUser(data.user)
  },
  async createUser(phone, password) {
    const { data, error } = await service.auth.admin.createUser({
      email: accountEmail(phone),
      password,
      email_confirm: true,
      // app_metadata is the number everything goes by; its owner can change the copy in user_metadata, which is
      // only there for copies of the app that still read it.
      user_metadata: { phone },
      app_metadata: { phone },
    })
    if (error?.code === 'email_exists' || error?.code === 'user_already_exists') return 'taken'
    if (error?.code === 'weak_password') return 'bad-password'
    if (error) throw error
    return { id: data.user.id }
  },
  async setPassword(id, password) {
    const { error } = await service.auth.admin.updateUserById(id, { password })
    if (error?.code === 'weak_password') return 'bad-password'
    if (error) throw error
    return 'ok'
  },
  async setPhone(id, phone) {
    // One call, which the auth service carries out as one transaction: the address and the number never differ.
    const { error } = await service.auth.admin.updateUserById(id, {
      email: accountEmail(phone),
      email_confirm: true,
      app_metadata: { phone },
    })
    if (error?.code === 'email_exists' || error?.code === 'user_already_exists') return 'taken'
    if (error) throw error
    return 'ok'
  },
  async setLocked(id, locked) {
    const { error } = await service.auth.admin.updateUserById(id, { ban_duration: locked ? LOCKED : 'none' })
    if (error) throw error
  },
  async deleteUser(id) {
    // The shop's rows go with it: both tables reference the account with "on delete cascade".
    const { error } = await service.auth.admin.deleteUser(id)
    // Already gone is what was asked for.
    if (error && error.code !== 'user_not_found') throw error
  },
  async stats() {
    const lines = []
    for (;;) {
      const { data, error } = await service
        .rpc('admin_shop_stats')
        .order('shop_id')
        .range(lines.length, lines.length + PAGE - 1)
      if (error) throw error
      if (data.length === 0) return lines
      for (const row of data) {
        lines.push({
          shopId: row.shop_id,
          shopName: row.shop_name,
          entryCount: Number(row.entry_count),
          lineCount: Number(row.line_count),
          noteBytes: Number(row.note_bytes),
          lastSyncedAt: row.last_synced_at,
        })
      }
    }
  },
  async databaseBytes() {
    const { data, error } = await service.rpc('admin_database_size')
    if (error) throw error
    return Number(data)
  },
  now: () => Date.now(),
}

/** Who the bearer token belongs to, asked of the auth service; null when there is none or it is not valid. */
async function callerOf(request: Request): Promise<string | null> {
  const token = /^Bearer (.+)$/i.exec(request.headers.get('Authorization') ?? '')?.[1]
  if (!token) return null
  const { data, error } = await service.auth.getUser(token)
  if (!error) return data.user.id
  if (error.status && error.status >= 400 && error.status < 500) return null
  throw error
}

const send = ({ status, body }: { status: number; body: unknown }) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

async function answer(request: Request): Promise<Reply> {
  const callerId = await callerOf(request)
  if (callerId === null) return refuse('signed-out')
  const command: unknown = await request.json().catch(() => null)
  return handleAdmin(deps, callerId, command)
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return send({ status: 405, body: { error: 'bad-request' } })
  try {
    return send(await answer(request))
  } catch (error) {
    // The reason stays in the function's log; passwords are never part of it.
    console.error(error)
    return send({ status: 500, body: { error: 'failed' } })
  }
})

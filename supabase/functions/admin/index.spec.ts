// The function as it is deployed, over a stand-in for Deno and the Supabase client. No network.
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { accountEmail } from '../../../src/domain/account/account'

const ADMIN = '00000000-0000-4000-8000-000000000001'
const SHOP = '00000000-0000-4000-8000-000000000002'
const PHONE = '0912345678'
const NEW_PHONE = '0987000111'

const api = vi.hoisted(() => ({
  getUser: vi.fn(),
  listUsers: vi.fn(),
  getUserById: vi.fn(),
  createUser: vi.fn(),
  updateUserById: vi.fn(),
}))
vi.mock('npm:@supabase/supabase-js@2.121.0/cors', () => ({ corsHeaders: {} }))
vi.mock('npm:@supabase/supabase-js@2.121.0', () => ({
  createClient: () => ({
    auth: { getUser: api.getUser, admin: api },
    from: () => ({
      select: () => ({
        eq: (_column: string, id: string) => ({
          maybeSingle: async () => ({ data: id === ADMIN ? { user_id: id } : null, error: null }),
        }),
      }),
    }),
  }),
}))

let serve: (request: Request) => Promise<Response>
beforeAll(async () => {
  vi.stubGlobal('Deno', {
    env: { get: () => 'stand-in' },
    serve: (handler: typeof serve) => void (serve = handler),
  })
  // Kept out of the type check: the file is written for Deno.
  const file = './index.ts'
  await import(/* @vite-ignore */ file)
})
beforeEach(() => {
  const shop = {
    id: SHOP,
    email: accountEmail(PHONE),
    created_at: '2026-01-01T00:00:00.000Z',
    user_metadata: { phone: PHONE },
    app_metadata: { phone: PHONE },
  }
  api.getUser.mockReset().mockResolvedValue({ data: { user: { id: ADMIN } }, error: null })
  api.listUsers.mockReset().mockImplementation(async ({ page }: { page: number }) => ({
    data: { users: page === 1 ? [shop] : [] },
    error: null,
  }))
  api.getUserById.mockReset().mockResolvedValue({ data: { user: shop }, error: null })
  api.createUser.mockReset().mockResolvedValue({ data: { user: { id: 'moi' } }, error: null })
  api.updateUserById.mockReset().mockResolvedValue({ data: {}, error: null })
})

const send = (command: unknown) =>
  serve(
    new Request('https://example.com/admin', {
      method: 'POST',
      headers: { Authorization: 'Bearer token' },
      body: JSON.stringify(command),
    }),
  )

describe('where the phone number an administrator gives is kept', () => {
  it('L2 changePhone keeps it where the shop cannot change it, with the address', async () => {
    expect((await send({ action: 'changePhone', id: SHOP, phone: NEW_PHONE })).status).toBe(200)
    expect(api.updateUserById.mock.calls).toEqual([
      [SHOP, expect.objectContaining({ email: accountEmail(NEW_PHONE), app_metadata: { phone: NEW_PHONE } })],
    ])
  })
  it('L2 changePhone writes nothing in user_metadata, which belongs to the shop', async () => {
    expect((await send({ action: 'changePhone', id: SHOP, phone: NEW_PHONE })).status).toBe(200)
    expect(api.updateUserById).toHaveBeenCalledTimes(1)
    expect(api.updateUserById.mock.calls[0]?.[1]).not.toHaveProperty('user_metadata')
  })
  it('L2 create keeps it where the shop cannot change it', async () => {
    expect((await send({ action: 'create', phone: NEW_PHONE, password: 'tiemtaphoa2027' })).status).toBe(200)
    expect(api.createUser.mock.calls[0]?.[0]).toMatchObject({ app_metadata: { phone: NEW_PHONE } })
  })
})

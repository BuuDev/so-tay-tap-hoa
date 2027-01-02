// The built app on this machine only: a made-up Supabase address, no .env file read, nothing sent out.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, preview } from 'vite'

export async function startSite() {
  // With an address the app shows its account screens; ".invalid" can never be a real one.
  process.env.VITE_SUPABASE_URL = 'https://ui-check.invalid'
  process.env.VITE_SUPABASE_ANON_KEY = 'ui-check'
  const outDir = await mkdtemp(join(tmpdir(), 'ui-check-'))
  const shared = { envDir: false, logLevel: 'warn', build: { outDir, emptyOutDir: true } }
  await build(shared)
  const server = await preview({ ...shared, preview: { host: '127.0.0.1', port: 4319, open: false } })
  return {
    url: server.resolvedUrls.local[0],
    async stop() {
      await server.close()
      await rm(outDir, { recursive: true, force: true })
    },
  }
}

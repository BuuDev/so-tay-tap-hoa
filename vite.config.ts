import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import vue from '@vitejs/plugin-vue'
import type { Plugin, Rolldown } from 'vite'
import { configDefaults, defineConfig } from 'vitest/config'
import { REMINDER_TIMES, dailyReminderIcs, reminderFile } from './src/domain/reminder/reminder.ts'

/** Every built file a page needs: itself, its scripts, and the styles and pictures those bring along. */
function filesOf(bundle: Rolldown.OutputBundle, page: string): Set<string> {
  const entry = Object.values(bundle).find(
    (file) => file.type === 'chunk' && file.isEntry && file.facadeModuleId?.endsWith(`/${page}`),
  )
  if (!entry) throw new Error(`Không thấy trang ${page} trong bản build.`)
  const files = new Set([page])
  const visit = (name: string) => {
    if (files.has(name)) return
    files.add(name)
    const file = bundle[name]
    if (file?.type !== 'chunk') return
    for (const next of [...file.imports, ...file.dynamicImports]) visit(next)
    for (const next of [...(file.viteMetadata?.importedCss ?? []), ...(file.viteMetadata?.importedAssets ?? [])]) {
      files.add(next)
    }
  }
  visit(entry.fileName)
  return files
}

/**
 * Writes dist/sw.js after the build: a service worker that stores every built file on first visit,
 * so the app opens without a network. The cache name carries a hash of the file list, so a new build
 * replaces the old files. The admin page is left out: a shop's phone never downloads it.
 */
function offline(): Plugin {
  let outDir = 'dist'
  let adminOnly = new Set<string>()
  return {
    name: 'offline-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    writeBundle(_options, bundle) {
      const admin = filesOf(bundle, 'admin.html')
      const app = filesOf(bundle, 'index.html')
      adminOnly = new Set([...admin].filter((file) => !app.has(file)))
    },
    closeBundle() {
      const files = (readdirSync(outDir, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[])
        .filter((entry) => entry.isFile())
        .map((entry) => relative(outDir, join(entry.parentPath, entry.name)).split('\\').join('/'))
        .filter((file) => file !== 'sw.js' && !adminOnly.has(file))
        .sort()
      const hash = createHash('sha256')
      for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)))
      const version = hash.digest('hex').slice(0, 12)
      const urls = ['./', ...files.filter((file) => file !== 'index.html').map((file) => `./${file}`)]
      writeFileSync(
        join(outDir, 'sw.js'),
        `const CACHE = 'so-doanh-thu-${version}'
const FILES = ${JSON.stringify(urls)}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // The static host may answer with "Vary: Origin"; the files are the same for everyone, so ignore it.
      const cached = await cache.match(request, { ignoreVary: true })
      if (cached) return cached
      // Opening the app itself always gets the stored page; any other address (a calendar file) is itself.
      const path = new URL(request.url).pathname
      const isApp = request.mode === 'navigate' && (path.endsWith('/') || path.endsWith('/index.html'))
      return (isApp && (await cache.match('./', { ignoreVary: true }))) || fetch(request)
    }),
  )
})
`,
      )
    },
  }
}

/**
 * Serves one calendar file per reminder time (nhac/2030.ics ...). A real file at a real address is
 * what an iPhone needs to offer "add to Calendar"; a file made up inside the page is not reliable there.
 */
function reminders(): Plugin {
  return {
    name: 'daily-reminder-files',
    generateBundle() {
      for (const time of REMINDER_TIMES) {
        this.emitFile({ type: 'asset', fileName: reminderFile(time), source: dailyReminderIcs(time) })
      }
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const time = REMINDER_TIMES.find((t) => request.url?.split('?')[0]?.endsWith(`/${reminderFile(t)}`))
        if (!time) return next()
        response.setHeader('Content-Type', 'text/calendar; charset=utf-8')
        response.end(dailyReminderIcs(time))
      })
    },
  }
}

export default defineConfig({
  // Relative paths, so the build works from any folder of a static host.
  base: './',
  build: { rolldownOptions: { input: { index: 'index.html', admin: 'admin.html' } } },
  plugins: [vue(), reminders(), offline()],
  // .claude/worktrees/ holds copies of this repo made for other work; their tests are not this copy's.
  test: { exclude: [...configDefaults.exclude, '.claude/**'] },
})

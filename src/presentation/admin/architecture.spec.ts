// What the files of the admin page may import, and words none of them may use.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const HERE = dirname(fileURLToPath(import.meta.url))
const SRC = resolve(HERE, '../..')

const files = readdirSync(HERE, { recursive: true, encoding: 'utf8' })
  .filter((path) => /\.(ts|vue)$/.test(path) && !path.endsWith('.spec.ts'))
  .map((path) => ({ path: path.split(sep).join('/'), text: readFileSync(join(HERE, path), 'utf8') }))

const scriptOf = (path: string, text: string) =>
  path.endsWith('.vue') ? [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n') : text

const isAllowed = (target: string) =>
  target === 'composition/admin' || /^(domain|presentation\/shared|presentation\/admin)\//.test(target)

/** Every file of src/ an admin file imports, as [who, what]. */
const imports = files.flatMap(({ path, text }) =>
  ts
    .preProcessFile(scriptOf(path, text), true, true)
    .importedFiles.map((file) => file.fileName)
    .filter((name) => name.startsWith('.'))
    .map(
      (name) =>
        [
          path,
          relative(SRC, resolve(HERE, dirname(path), name))
            .split(sep)
            .join('/'),
        ] as const,
    ),
)

describe('the files of the admin page', () => {
  it('are found, in every folder', () => {
    const folders = new Set(files.map((file) => file.path.split('/').slice(0, -1).join('/')))
    expect([...folders].sort()).toEqual(['', 'account', 'login', 'shared', 'shops', 'shops/dialogs'])
  })
  it('import only composition/admin, domain, the shared components and each other', () => {
    const bad = imports.filter(([, target]) => !isAllowed(target)).map(([path, target]) => `${path} -> ${target}`)
    expect(bad).toEqual([])
  })
  it('do not use the sign-in screen of the shop app', () => {
    expect(imports.length).toBeGreaterThan(0)
    expect(imports.filter(([, target]) => target.startsWith('presentation/shop/signin'))).toEqual([])
  })
  it('say neither "tiệm" nor "cất"', () => {
    expect(files.filter(({ text }) => /tiệm|cất/i.test(text.normalize('NFC'))).map(({ path }) => path)).toEqual([])
  })
})

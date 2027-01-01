// AC-P: the layer boundaries, checked against the real source files.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const SRC = dirname(fileURLToPath(import.meta.url))
const LAYERS = ['domain', 'application', 'infrastructure', 'presentation', 'composition'] as const
type Layer = (typeof LAYERS)[number]

interface Source {
  path: string
  code: string
}

// For .vue files only the <script> blocks count.
const scriptOf = (path: string, text: string) =>
  path.endsWith('.vue') ? [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n') : text

const sources: Source[] = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .map((file) => file.split(sep).join('/'))
  .filter((path) => /\.(ts|vue)$/.test(path) && !path.endsWith('.spec.ts'))
  .map((path) => ({ path, code: scriptOf(path, readFileSync(join(SRC, path), 'utf8')) }))

// import, export-from and import(), including type-only ones.
const specifiers = (code: string) => ts.preProcessFile(code, true, true).importedFiles.map((f) => f.fileName)

const withoutComments = (code: string) =>
  ts.createPrinter({ removeComments: true }).printFile(ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true))

// A relative import as a path under src/; null for a package.
const target = (from: string, specifier: string) =>
  specifier.startsWith('.') ? relative(SRC, resolve(SRC, dirname(from), specifier)).split(sep).join('/') : null

const layerOf = (path: string) => path.split('/')[0]
const filesOf = (layer: Layer) => sources.filter((s) => layerOf(s.path) === layer)

const badImports = (files: Source[], allowed: (to: string | null, specifier: string) => boolean) =>
  files.flatMap((file) =>
    specifiers(file.code)
      .filter((specifier) => !allowed(target(file.path, specifier), specifier))
      .map((specifier) => `${file.path} -> ${specifier}`),
  )

const usesGlobal = (files: Source[], names: string[]) => {
  const pattern = new RegExp(`(?<![\\w$.])(${names.join('|')})\\s*\\??\\.`)
  return files.filter((file) => pattern.test(withoutComments(file.code))).map((file) => file.path)
}

const within = (to: string | null, ...layers: Layer[]) => to !== null && layers.some((l) => layerOf(to) === l)

describe('AC-P the checker itself', () => {
  it('sees every import form and ignores comments', () => {
    const code = [
      "import a from './a'",
      "import type { B } from './b'",
      "export { c } from './c'",
      "export * from './d'",
      "const e = () => import('./e')",
      "// import f from './f'",
    ].join('\n')
    expect(specifiers(code)).toEqual(['./a', './b', './c', './d', './e'])
    const probe = (text: string) => usesGlobal([{ path: 'p.ts', code: text }], ['window'])
    expect(probe('window.alert(1)')).toEqual(['p.ts'])
    expect(probe('// window.alert(1)\n/* window.x */\nconst a = other.window.x')).toEqual([])
  })
})

describe('AC-P layers', () => {
  it.each(LAYERS)('%s has files to check', (layer) => {
    expect(filesOf(layer).length).toBeGreaterThan(0)
  })

  it('domain imports only domain, and no package', () => {
    expect(badImports(filesOf('domain'), (to) => within(to, 'domain'))).toEqual([])
  })
  it('domain does not touch the browser', () => {
    expect(
      usesGlobal(filesOf('domain'), ['localStorage', 'sessionStorage', 'document', 'window', 'navigator']),
    ).toEqual([])
  })
  it('application imports only domain, application and vue', () => {
    expect(
      badImports(filesOf('application'), (to, name) => name === 'vue' || within(to, 'domain', 'application')),
    ).toEqual([])
  })
  it('application does not touch the browser', () => {
    expect(usesGlobal(filesOf('application'), ['localStorage', 'document', 'navigator'])).toEqual([])
  })
  it('infrastructure imports only domain, application and itself', () => {
    expect(
      badImports(
        filesOf('infrastructure'),
        (to) => to === null || within(to, 'domain', 'application', 'infrastructure'),
      ),
    ).toEqual([])
  })
  it('presentation imports only domain, composition, itself and packages', () => {
    expect(
      badImports(filesOf('presentation'), (to) => to === null || within(to, 'domain', 'composition', 'presentation')),
    ).toEqual([])
  })
  it('only composition and main.ts wire application to infrastructure', () => {
    const wiring = sources.filter((s) => {
      const targets = specifiers(s.code).map((name) => target(s.path, name))
      return (
        layerOf(s.path) !== 'infrastructure' &&
        targets.some((to) => within(to, 'application')) &&
        targets.some((to) => within(to, 'infrastructure'))
      )
    })
    expect(wiring.filter((s) => layerOf(s.path) !== 'composition' && s.path !== 'main.ts').map((s) => s.path)).toEqual(
      [],
    )
  })
})

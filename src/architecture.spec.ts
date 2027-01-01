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
  /** The file as it is. */
  text: string
  /** What of it is TypeScript, on the lines it has in the file. */
  code: string
}

// For .vue files only the <script> blocks count; the rest is left empty, so line numbers stay true.
const scriptOf = (path: string, text: string) => {
  if (!path.endsWith('.vue')) return text
  let [code, from] = ['', 0]
  for (const block of text.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/g)) {
    const start = block.index + block[1]!.length
    code += text.slice(from, start).replace(/[^\n]/g, '') + block[2]
    from = start + block[2]!.length
  }
  return code
}

const source = (path: string, text: string): Source => ({ path, text, code: scriptOf(path, text) })

const sources: Source[] = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .map((file) => file.split(sep).join('/'))
  .filter((path) => /\.(ts|vue)$/.test(path) && !path.endsWith('.spec.ts'))
  .map((path) => source(path, readFileSync(join(SRC, path), 'utf8')))

// import, export-from and import(), including type-only ones.
const specifiers = (code: string) => ts.preProcessFile(code, true, true).importedFiles.map((f) => f.fileName)

const withoutComments = (code: string) =>
  ts.createPrinter({ removeComments: true }).printFile(ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true))

// A relative import as a path under src/; null for a package.
const target = (from: string, specifier: string) =>
  specifier.startsWith('.')
    ? relative(SRC, resolve(SRC, dirname(from), specifier))
        .split(sep)
        .join('/')
    : null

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
    const probe = (text: string) => usesGlobal([source('p.ts', text)], ['window'])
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
  it('the shared components know nothing of the app: no composition, application or infrastructure', () => {
    const shared = sources.filter((s) => s.path.startsWith('presentation/shared/components/'))
    expect(shared.filter((s) => s.path.endsWith('.vue')).length).toBeGreaterThan(0)
    expect(badImports(shared, (to) => !within(to, 'composition', 'application', 'infrastructure'))).toEqual([])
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

describe('AC-P files the admin function shares with the app', () => {
  // Deno reads these straight from src/, so an import the bundler would resolve breaks the function.
  const SHARED = ['domain/account/account.ts', 'domain/account/shops.ts']

  it.each(SHARED)('%s imports nothing', (path) => {
    const file = sources.find((source) => source.path === path)
    expect(file).toBeDefined()
    expect(specifiers(file!.code)).toEqual([])
  })
  it('are the only files of the app the function imports', () => {
    const folder = resolve(SRC, '../supabase/functions/admin')
    const taken = readdirSync(folder)
      .filter((name) => name.endsWith('.ts') && !name.endsWith('.spec.ts'))
      .flatMap((name) => specifiers(readFileSync(join(folder, name), 'utf8')))
      .map((specifier) =>
        specifier.startsWith('.') ? relative(SRC, resolve(folder, specifier)).split(sep).join('/') : '',
      )
      .filter((path) => path !== '' && !path.startsWith('../'))
    expect([...new Set(taken)].sort()).toEqual(SHARED)
  })
})

// ----- The rules of .claude/rules/luat-code.md. What breaks one is named as "file:line what". -----

const inFolder = (folder: string) => sources.filter((s) => s.path.startsWith(folder))
const screens = [...inFolder('presentation/shop/'), ...inFolder('presentation/admin/')]
const isVue = (file: Source) => file.path.endsWith('.vue')

const lineAt = (text: string, position: number) => text.slice(0, position).split('\n').length

/** Like `badImports`, with the line of each import. */
const forbidden = (files: Source[], allowed: (to: string | null, specifier: string) => boolean) =>
  files.flatMap((file) =>
    ts
      .preProcessFile(file.code, true, true)
      .importedFiles.filter(({ fileName }) => !allowed(target(file.path, fileName), fileName))
      .map(({ fileName, pos }) => `${file.path}:${lineAt(file.code, pos)} ${fileName}`),
  )

/** Goes through the code of each file; `judge` names what is wrong with a node, or returns nothing. */
const findings = (files: Source[], judge: (node: ts.Node) => string | undefined | false) =>
  files.flatMap((file) => {
    const tree = ts.createSourceFile('x.ts', file.code, ts.ScriptTarget.Latest, true)
    const found: string[] = []
    const visit = (node: ts.Node): void => {
      const wrong = judge(node)
      if (wrong) found.push(`${file.path}:${lineAt(file.code, node.getStart(tree))} ${wrong}`)
      ts.forEachChild(node, visit)
    }
    visit(tree)
    return found
  })

/** The global `name` itself, also as `window.name`; not a property, key or declaration that shares its name. */
const isGlobal = (node: ts.Node, name: string): boolean => {
  if (!ts.isIdentifier(node) || node.text !== name) return false
  const { parent } = node
  if (ts.isPropertyAccessExpression(parent) && parent.name === node) {
    return ts.isIdentifier(parent.expression) && ['window', 'globalThis', 'self'].includes(parent.expression.text)
  }
  return !('name' in parent && parent.name === node) && !(ts.isBindingElement(parent) && parent.propertyName === node)
}
const usesOf = (names: string[]) => (node: ts.Node) => names.find((name) => isGlobal(node, name))

const callsFetch = (node: ts.Node) => isGlobal(node, 'fetch') && 'fetch'

/** The date, the time or chance, taken from the system instead of through a port. */
const asksSystem = (node: ts.Node) => {
  if (ts.isNewExpression(node) && !node.arguments?.length && isGlobal(node.expression, 'Date')) return 'new Date()'
  if (!ts.isPropertyAccessExpression(node)) return
  return ['Date.now', 'Math.random'].find((name) => node.getText() === name)
}

/** What is taken from vue by value, other than the four names the rule allows. Types are always fine. */
const wrongFromVue = (node: ts.Node) => {
  if (!ts.isImportDeclaration(node) || (node.moduleSpecifier as ts.StringLiteral).text !== 'vue') return
  const clause = node.importClause
  if (!clause || clause.isTypeOnly) return
  const bindings = clause.namedBindings
  if (clause.name || !bindings || ts.isNamespaceImport(bindings)) return 'all of vue'
  return bindings.elements
    .filter(
      (e) => !e.isTypeOnly && !['ref', 'shallowRef', 'reactive', 'computed'].includes((e.propertyName ?? e.name).text),
    )
    .map((e) => e.name.text)
    .join(', ')
}

const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i
const isVietnamese = (text: string) => VIETNAMESE.test(text.normalize('NFC'))

/** A piece of text with Vietnamese words in it, unless it only goes to the console. */
const vietnameseText = (node: ts.Node) => {
  const isText = ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)
  if (!isText || !isVietnamese(node.text)) return
  for (let up: ts.Node = node; up; up = up.parent) {
    if (ts.isCallExpression(up) && /^console\./.test(up.expression.getText())) return
  }
  return JSON.stringify(node.text)
}

const templateOf = (text: string) =>
  text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<!--[\s\S]*?-->/g, '')

const lineCount = (text: string) => text.replace(/\n$/, '').split('\n').length
const scriptLines = ({ text }: Source) =>
  [...text.matchAll(/<script\b[^>]*>\n?([\s\S]*?)<\/script>/g)].reduce((sum, m) => sum + lineCount(m[1] ?? ''), 0)

const report = (title: string, lines: string[]) => console.info([`${title}: ${lines.length}`, ...lines].join('\n  '))

describe('the checker of the code rules', () => {
  const probe = (text: string, judge: (node: ts.Node) => string | undefined | false, path = 'p.ts') =>
    findings([source(path, text)], judge)

  it('gives the line in the file, also for a .vue file', () => {
    const vue =
      '<template>\n  <p />\n</template>\n<script setup lang="ts">\nimport a from \'./a\'\nDate.now()\n</script>'
    expect(probe(vue, asksSystem, 'p.vue')).toEqual(['p.vue:6 Date.now'])
    expect(forbidden([source('p.vue', vue)], () => false)).toEqual(['p.vue:5 ./a'])
    expect(scriptLines(source('p.vue', vue))).toBe(2)
  })
  it('knows a global from something that only shares its name', () => {
    const judge = usesOf(['document', 'crypto', 'localStorage'])
    expect(probe('document.title', judge)).toHaveLength(1)
    expect(probe('const c = crypto', judge)).toHaveLength(1)
    expect(probe('window.localStorage.clear()', judge)).toHaveLength(1)
    expect(probe('// document\nbook.document\nconst a = { document: 1 }\nconst b = "crypto"', judge)).toEqual([])
    expect(probe('fetch("/x"); api.fetch()', callsFetch)).toHaveLength(1)
  })
  it('knows today and chance from a date that was given', () => {
    expect(probe('new Date(); new Date; Date.now(); Math.random()', asksSystem)).toHaveLength(4)
    expect(probe('new Date(2026, 1, 1); new Date(at); Math.round(1)', asksSystem)).toEqual([])
  })
  it('knows a type of vue from the rest of it', () => {
    expect(probe("import { ref, type Ref } from 'vue'\nimport type { Component } from 'vue'", wrongFromVue)).toEqual([])
    expect(probe("import { ref, watch } from 'vue'", wrongFromVue)).toEqual(['p.ts:1 watch'])
    expect(probe("import * as vue from 'vue'", wrongFromVue)).toHaveLength(1)
  })
  it('finds Vietnamese text, and not in comments or what goes to the console', () => {
    expect(probe('// đã\nconst a = `Đã ghi ${n}`\nconsole.error("Lỗi", "đó")\nconst b = "ok"', vietnameseText)).toEqual(
      ['p.ts:2 "Đã ghi "'],
    )
    expect(templateOf('<script>đ</script><template><!-- đ -->x</template>')).toBe('<template>x</template>')
  })
})

describe('code rules: who may import what', () => {
  it('composition does not import presentation', () => {
    expect(forbidden(filesOf('composition'), (to) => !within(to, 'presentation'))).toEqual([])
  })
  it('main.ts and admin.ts import only composition, presentation, vue, styles and fonts', () => {
    const entries = sources.filter((s) => s.path === 'main.ts' || s.path === 'admin.ts')
    expect(entries).toHaveLength(2)
    expect(
      forbidden(entries, (to, name) =>
        to === null ? name === 'vue' || name.startsWith('@fontsource/') : within(to, 'composition', 'presentation'),
      ),
    ).toEqual([])
  })
  it('@supabase is imported only in infrastructure/supabase', () => {
    const isSupabase = (name: string) => name.includes('@supabase/')
    const home = inFolder('infrastructure/supabase/')
    expect(forbidden(home, (_to, name) => !isSupabase(name)).length).toBeGreaterThan(0)
    expect(
      forbidden(
        sources.filter((s) => !home.includes(s)),
        (_to, name) => !isSupabase(name),
      ),
    ).toEqual([])
  })
  it('application takes only ref, shallowRef, reactive, computed and types from vue', () => {
    expect(findings(filesOf('application'), wrongFromVue)).toEqual([])
  })
  it('the shared components import nothing of a screen', () => {
    const shared = inFolder('presentation/shared/components/')
    expect(forbidden(shared, (to) => !/^presentation\/(shop|admin)\//.test(to ?? ''))).toEqual([])
  })
  it.each([
    ['admin', 'shop'],
    ['shop', 'admin'],
  ])('the screens of %s import nothing of those of %s', (own, other) => {
    const files = inFolder(`presentation/${own}/`)
    expect(files.length).toBeGreaterThan(0)
    expect(forbidden(files, (to) => !to?.startsWith(`presentation/${other}/`))).toEqual([])
  })
  it('nothing the admin page brings in, however far, opens the book of the shop', () => {
    const find = (path: string) => sources.find((s) => [path, `${path}.ts`, `${path}/index.ts`].includes(s.path))
    const reached = new Set<string>()
    const follow = (file: Source | undefined): void => {
      if (!file || reached.has(file.path)) return
      reached.add(file.path)
      for (const name of specifiers(file.code)) follow(find(target(file.path, name) ?? ''))
    }
    follow(find('admin'))
    expect(reached).toContain('composition/admin.ts')
    expect([...reached].filter((path) => path === 'composition/shop.ts')).toEqual([])
  })
})

describe('code rules: one set of styles', () => {
  // Any way to bring a sheet in: import in a script, `src` of a <style>, @import or url() in a sheet.
  const names = (text: string, file: string) => new RegExp(`['"(/]${file.replace('.', '\\.')}['")?]`).test(text)

  it('sees every way to bring a sheet in', () => {
    for (const use of [
      "import './presentation/style.css'",
      '@import url(../style.css);',
      '<style src="./style.css">',
    ]) {
      expect(names(use, 'style.css')).toBe(true)
    }
    expect(names("import './base-style.css' // style.css", 'style.css')).toBe(false)
  })
  it('nothing in src brings in the old presentation/style.css', () => {
    const users = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
      .map((file) => file.split(sep).join('/'))
      .filter((path) => /\.(ts|vue|css)$/.test(path) && !path.endsWith('.spec.ts'))
      .filter((path) => names(readFileSync(join(SRC, path), 'utf8'), 'style.css'))
    expect(users).toEqual([])
  })
})

describe('code rules: the browser, the clock and chance', () => {
  const STORES = ['localStorage', 'sessionStorage']

  it('application touches no browser', () => {
    const judge = usesOf(['window', 'document', 'navigator', 'crypto', ...STORES])
    expect(findings(filesOf('application'), (node) => judge(node) ?? callsFetch(node))).toEqual([])
  })
  it('application does not ask the system for the time or for chance', () => {
    expect(findings(filesOf('application'), asksSystem)).toEqual([])
  })
  it('domain does not ask the system for the time or for chance', () => {
    expect(findings(filesOf('domain'), asksSystem)).toEqual([])
  })
  it('presentation does not store, fetch, encrypt or print by itself', () => {
    const judge = usesOf(['crypto', ...STORES])
    const prints = (node: ts.Node) =>
      ts.isPropertyAccessExpression(node) && node.getText() === 'window.print' && 'window.print'
    expect(findings(filesOf('presentation'), (node) => judge(node) ?? (callsFetch(node) || prints(node)))).toEqual([])
  })
})

describe('code rules: size', () => {
  const vue = sources.filter(isVue)
  const longer = (size: (file: Source) => number, limit: number) =>
    vue.filter((file) => size(file) > limit).map((file) => `${file.path} (${size(file)})`)
  const whole = (file: Source) => lineCount(file.text)

  it('a .vue file has at most 300 lines, its script at most 150', () => {
    expect(longer(whole, 300)).toEqual([])
    expect(longer(scriptLines, 150)).toEqual([])
  })
  it('names the files past the goal of 150 lines, and 60 for the script', () => {
    report('.vue files over 150 lines', longer(whole, 150))
    report('.vue scripts over 60 lines', longer(scriptLines, 60))
    expect(vue.length).toBeGreaterThan(0)
  })
})

describe('code rules: types', () => {
  it('nothing is any', () => {
    expect(findings(sources, (node) => node.kind === ts.SyntaxKind.AnyKeyword && 'any')).toEqual([])
  })
  it('no error of TypeScript is silenced', () => {
    const silenced = sources.flatMap((file) =>
      [...file.text.matchAll(/@ts-(ignore|expect-error)/g)].map((m) => `${file.path}:${lineAt(file.text, m.index)}`),
    )
    expect(silenced).toEqual([])
  })
})

describe('code rules: where the words of the screens are', () => {
  it('not in application or composition', () => {
    expect(findings([...filesOf('application'), ...filesOf('composition')], vietnameseText)).toEqual([])
  })
  it('names the screens that still have words in the template or the script instead of in *.texts.ts', () => {
    const files = screens.filter(isVue)
    const inTemplate = files.filter((file) => isVietnamese(templateOf(file.text))).map((file) => file.path)
    report('.vue screens with words in the template', inTemplate)
    report('.vue screens with words in the script', findings(files, vietnameseText))
    expect(files.length).toBeGreaterThan(0)
  })
})

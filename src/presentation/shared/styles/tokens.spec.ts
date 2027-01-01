// The design tokens: every name a screen uses is there, and the fallbacks in the shared components say the same.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const HERE = dirname(fileURLToPath(import.meta.url))
const PRESENTATION = join(HERE, '../..')
const COMPONENTS = join(HERE, '../components')
const read = (...path: string[]) => readFileSync(join(...path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const tidy = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase()

/** What the first `:root { ... }` of a sheet gives each name. */
const tokensOf = (css: string) => {
  const block = css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? ''
  return new Map([...block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1] ?? '', tidy(m[2] ?? '')]))
}

/** Every `var(--name, fallback)`; a fallback may hold brackets of its own. */
const fallbacksOf = (css: string) =>
  [...css.matchAll(/var\(\s*(--[\w-]+)\s*,/g)].map((match) => {
    const start = match.index + match[0].length
    let end = start
    for (let depth = 1; end < css.length; end++) {
      if (css[end] === '(') depth++
      if (css[end] === ')' && --depth === 0) break
    }
    return { name: match[1] ?? '', value: tidy(css.slice(start, end)) }
  })

const declaredIn = (css: string) => [...css.matchAll(/(--[\w-]+)['"]?\s*:/g)].map((m) => m[1] ?? '')

/** Names a sheet uses that are not `known`. */
const missingFrom = (known: ReadonlySet<string>, css: string) => {
  const used = [...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1] ?? '')
  return [...new Set(used)].filter((name) => !known.has(name))
}

const tokens = tokensOf(read(HERE, 'tokens.css'))
const sheets = readdirSync(PRESENTATION, { recursive: true, encoding: 'utf8' }).filter(
  (file) => /\.(vue|css)$/.test(file) && file !== join('shared', 'styles', 'tokens.css'),
)

describe('tokens.css', () => {
  it('reads names, values, uses and fallbacks', () => {
    expect([...tokensOf(':root {\n --a: #FFF;\n --b: calc(1px + env(x));\n}')]).toEqual([
      ['--a', '#fff'],
      ['--b', 'calc(1px + env(x))'],
    ])
    expect(fallbacksOf('a { b: var(--x, rgb(1 2 3)) var(--y) var(--z, 4px) }')).toEqual([
      { name: '--x', value: 'rgb(1 2 3)' },
      { name: '--z', value: '4px' },
    ])
    const css = 'a { --own: 1px; b: var(--own) var(--known) var(--lost, var(--lost-too)) }'
    expect(declaredIn(css)).toEqual(['--own'])
    expect(missingFrom(new Set(['--known', '--own']), css)).toEqual(['--lost', '--lost-too'])
  })
  it('has every name used in a screen, a component or a sheet', () => {
    expect(sheets.length).toBeGreaterThan(50)
    expect(tokens.size).toBeGreaterThan(20)
    // A screen may also hand a measure of its own down to what is inside it, such as the columns of a table.
    const local = sheets.flatMap((file) => declaredIn(read(PRESENTATION, file)))
    const known = new Set([...tokens.keys(), ...local])
    expect(sheets.flatMap((file) => missingFrom(known, read(PRESENTATION, file)).map((n) => `${file} ${n}`))).toEqual(
      [],
    )
  })
  it('agrees with each fallback written in a shared component', () => {
    const files = readdirSync(COMPONENTS).filter((file) => file.endsWith('.vue'))
    const used = files.flatMap((file) => fallbacksOf(read(COMPONENTS, file)).map((f) => ({ file, ...f })))
    expect(used.length).toBeGreaterThan(0)
    expect(used.filter((f) => tokens.get(f.name) !== f.value)).toEqual([])
  })
})

// The bar of tabs is solid: words of the page seen through it would run into the names of the tabs.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = 'src/presentation'
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const rulesOf = (css: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1] ?? '', body: m[2] ?? '' }))

/** Every rule of any sheet that reaches the bar. */
const rules = readdirSync(ROOT, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(vue|css)$/.test(file))
  .flatMap((file) => rulesOf(read(file)))
  .filter((rule) => /\.tabbar\b/.test(rule.selector))

describe('the bar of tabs', () => {
  it('does not blur what is behind it', () => {
    expect(rules.length).toBeGreaterThan(0)
    expect(read('shop/TabBar.vue')).not.toMatch(/backdrop-filter/i)
    expect(rules.filter((rule) => /backdrop-filter/i.test(rule.body))).toEqual([])
  })
  it('has a colour nothing shows through', () => {
    const backgrounds = rules.flatMap((rule) => rule.body.match(/background(?:-color)?:\s*[^;]+/g) ?? [])
    expect(backgrounds).toEqual(['background: var(--bar-bg)'])
    expect(read('shared/styles/tokens.css').match(/--bar-bg:\s*([^;]+);/g)).toEqual([
      expect.stringMatching(/:\s*#(?:[0-9a-f]{3}|[0-9a-f]{6});$/i),
    ])
  })
})

// Words the app no longer uses on screen (.claude/rules/bang-tu.md), looked for in the real source files.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const SRC = dirname(fileURLToPath(import.meta.url))
/** Outside src/, but on screen all the same: the title of a page and the name under the icon. */
const PAGES = ['index.html', 'admin.html', 'public/manifest.webmanifest']

/** Every string and template text in a script; comments are not among them. */
function stringsOf(code: string): string[] {
  const found: string[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      found.push(node.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true))
  return found
}

/** What of a file can reach the screen. A template counts whole, without its comments. */
function wordsOf(path: string, text: string): string {
  if (PAGES.includes(path)) return text.replace(/<!--[\s\S]*?-->/g, '')
  if (!path.endsWith('.vue')) return stringsOf(text).join('\n')
  const scripts = [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => stringsOf(m[1] ?? ''))
  const template = text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<!--[\s\S]*?-->/g, '')
  return [...scripts, template].join('\n')
}

const tidy = (text: string) => text.normalize('NFC').toLowerCase().replace(/\s+/g, ' ')

const read = (root: string) => (path: string) => ({
  path,
  words: tidy(wordsOf(path, readFileSync(join(root, path), 'utf8'))),
})
const sources = [
  ...readdirSync(SRC, { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.(ts|vue)$/.test(path) && !path.endsWith('.spec.ts'))
    .map(read(SRC)),
  ...PAGES.map(read(dirname(SRC))),
]

describe('words no longer used on screen', () => {
  it('looks at real text, and not at comments', () => {
    expect(sources.some((s) => s.words.includes('sao lưu ra tệp'))).toBe(true)
    const script = '<script setup>\n// tiệm\nconst a = `Ghi ${b} xong`\n</script>'
    const sample = `${script}\n<template><!-- tiệm -->Chữ</template>`
    expect(tidy(wordsOf('x.vue', sample))).toBe('ghi xong <template>chữ</template>')
    expect(tidy(wordsOf('x.vue', '<template><p>Các\n  Tiệm</p></template>'))).toContain('các tiệm')
  })
  it.each(PAGES)('looks at %s too', (page) => {
    expect(sources.find((s) => s.path === page)?.words).toContain('sổ doanh thu')
    expect(tidy(wordsOf(page, '<!-- tiệm --><title>Các  Tiệm</title>'))).toBe('<title>các tiệm</title>')
  })
  it('looks at every *.texts.ts, and at the admin page', () => {
    const texts = sources.filter((s) => s.path.endsWith('.texts.ts'))
    const withWords = texts.filter((s) => /[ạảấầẩẫậắằẵặđếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỹ]/.test(s.words)).map((s) => s.path)
    expect(withWords).toEqual(texts.map((s) => s.path))
    for (const folder of ['presentation/admin/', 'presentation/shop/']) {
      expect(withWords.some((path) => path.startsWith(folder))).toBe(true)
      expect(sources.some((s) => s.path.startsWith(folder) && s.path.endsWith('.vue'))).toBe(true)
    }
  })
  // "cho con số này" is about a figure, not about somebody's child.
  it.each([
    ['cất lên mạng', /cất lên mạng/],
    ['Gửi sổ', /gửi sổ/],
    ['cho con', /cho con(?! số)(?!\p{L})/u],
    ['người cài', /người cài(?!\p{L})/u],
    ['tiệm', /tiệm/],
    ['sẽ tự thử lại', /sẽ tự thử lại/],
    ['ứng dụng thuế', /ứng dụng thuế/],
    ['mức chịu thuế', /mức chịu thuế/],
    ['Khách trả bằng', /khách trả bằng/],
  ])('"%s" is nowhere', (_name, pattern) => {
    expect(sources.filter((s) => pattern.test(s.words)).map((s) => s.path)).toEqual([])
  })
})

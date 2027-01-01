import { describe, expect, it } from 'vitest'
import { ACTION_LABEL, formFieldGuide, revenueNoticeGuide } from './index'

const input = (over: Partial<{ year: number; total: number; taxCode: string }> = {}) => ({
  year: 2026,
  total: 350_000_000,
  taxCode: '8123456789',
  ...over,
})

const fields = (over: Parameters<typeof input>[0] = {}) =>
  formFieldGuide(input(over)).flatMap((section) => section.fields)
const field = (code: string, over: Parameters<typeof input>[0] = {}) => fields(over).find((f) => f.code === code)

describe('AC-N ACTION_LABEL', () => {
  it('has four different non-empty labels', () => {
    expect(Object.keys(ACTION_LABEL).sort()).toEqual(['auto', 'choose', 'skip', 'type'])
    const labels = Object.values(ACTION_LABEL)
    expect(labels.every((label) => label.trim() !== '')).toBe(true)
    expect(new Set(labels).size).toBe(4)
  })
})

describe('AC-N formFieldGuide', () => {
  it('is complete, with unique codes inside a section', () => {
    const sections = formFieldGuide(input())
    expect(sections.length).toBeGreaterThan(0)
    expect(fields().length).toBeGreaterThan(0)
    for (const section of sections) {
      const codes = section.fields.map((f) => f.code)
      expect(new Set(codes).size).toBe(codes.length)
    }
    for (const f of fields()) {
      expect(f.code.trim()).not.toBe('')
      expect(f.name.trim()).not.toBe('')
      expect(f.what.trim()).not.toBe('')
      expect(Object.keys(ACTION_LABEL)).toContain(f.action)
    }
  })
  it('has a "Mục A" section', () => {
    expect(formFieldGuide(input()).some((s) => s.title.includes('Mục A'))).toBe(true)
  })
  it.each([
    [0, '0', '0 đồng'],
    [350_000_000, '350000000', '350.000.000 đồng'],
    [1_000_000_000, '1000000000', '1.000.000.000 đồng'],
  ])('gives total %d to type in (2) and (6)', (total, copy, text) => {
    for (const code of ['(2)', '(6)']) {
      expect(field(code, { total })?.action).toBe('type')
      expect(field(code, { total })?.value).toMatchObject({ copy, text })
    }
  })
  it('has exactly two fields to type', () => {
    expect(
      fields()
        .filter((f) => f.action === 'type')
        .map((f) => f.code)
        .sort(),
    ).toEqual(['(2)', '(6)'])
  })
  it.each([
    ['(1)', 'choose'],
    ['(3)', 'skip'],
    ['(4)', 'skip'],
    ['(5)', 'auto'],
    ['(8)', 'auto'],
    ['[01]', 'choose'],
    ['[03]', 'skip'],
    ['Mục C', 'skip'],
  ])('field %s is "%s"', (code, action) => {
    expect(field(code)?.action).toBe(action)
  })
  it('names the business group in (1)', () => {
    expect(field('(1)')?.what).toContain('Phân phối, cung cấp hàng hóa')
  })
  it.each([2026, 2029])('puts the year %d in [01]', (year) => {
    expect(field('[01]', { year })?.what).toContain(String(year))
  })
  it.each(['Mục B', 'Mục C', 'Mục D', 'Mục E'])('has a field %s', (code) => {
    expect(field(code)).toBeDefined()
  })
  it('offers the tax code to copy', () => {
    expect(fields().some((f) => f.value?.copy === '8123456789')).toBe(true)
  })
  it('has no empty value to copy without a tax code', () => {
    expect(fields({ taxCode: '' }).some((f) => f.value?.copy === '')).toBe(false)
  })
})

describe('AC-N revenueNoticeGuide step "fill"', () => {
  it.each(['Tổng doanh thu thuế GTGT', 'Doanh thu thuế thu nhập cá nhân', 'Phân phối, cung cấp hàng hóa'])(
    'mentions "%s"',
    (text) => {
      const fill = revenueNoticeGuide({ ...input(), emptyMonths: [] }).find((step) => step.id === 'fill')
      expect(fill?.todo.join('\n')).toContain(text)
    },
  )
})

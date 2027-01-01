import { describe, expect, it } from 'vitest'
import { DONE_STEP, GLOSSARY, revenueNoticeGuide, type GuideInput } from './index'

const input = (over: Partial<GuideInput> = {}): GuideInput => ({
  year: 2026,
  total: 350_000_000,
  taxCode: '8123456789',
  emptyMonths: [],
  ...over,
})

const guide = (over: Partial<GuideInput> = {}) => revenueNoticeGuide(input(over))
const valuesOf = (over: Partial<GuideInput> = {}) => guide(over).flatMap((step) => step.values ?? [])
const textOf = (over: Partial<GuideInput> = {}) => JSON.stringify(guide(over))

describe('AC-D revenueNoticeGuide', () => {
  it('has unique step ids and ends with DONE_STEP', () => {
    const ids = guide().map((step) => step.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.at(-1)).toBe(DONE_STEP)
  })
  it('offers the year total to read and to copy', () => {
    expect(valuesOf()).toContainEqual(expect.objectContaining({ copy: '350000000', text: '350.000.000 đồng' }))
  })
  it('offers a total of 0 as digits', () => {
    expect(valuesOf({ total: 0 })).toContainEqual(expect.objectContaining({ copy: '0', text: '0 đồng' }))
  })
  it('names the empty months in the first step "book"', () => {
    const book = guide({ emptyMonths: [3, 7] })[0]
    expect(book?.id).toBe('book')
    const text = JSON.stringify(book).toLowerCase()
    expect(text).toContain('tháng 3')
    expect(text).toMatch(/tháng 7|tháng 3, 7|tháng 3 và 7/)
  })
  it('does not say "Còn trống" when no month is empty', () => {
    const book = guide({ emptyMonths: [] })[0]
    expect(book?.id).toBe('book')
    expect(JSON.stringify(book)).not.toContain('Còn trống')
  })
  it('offers the tax code to copy, and an empty copy without one', () => {
    const withCode = guide()
    const step = withCode.find((s) => s.values?.some((v) => v.copy === '8123456789'))
    const label = step?.values?.find((v) => v.copy === '8123456789')?.label
    expect(label).toBeDefined()
    const without = guide({ taxCode: '' }).find((s) => s.id === step?.id)
    expect(without?.values?.find((v) => v.label === label)?.copy).toBe('')
  })
  it.each([2026, 2029])('mentions the year %d', (year) => {
    expect(textOf({ year }).toLowerCase()).toContain(`năm ${year}`)
  })
  it.each(['01/TKN-CNKD', 'S1a-HKD'])('mentions form %s', (form) => {
    expect(textOf()).toContain(form)
  })
})

describe('AC-D GLOSSARY', () => {
  it('is not empty, has unique terms and a meaning for each', () => {
    expect(GLOSSARY.length).toBeGreaterThan(0)
    expect(new Set(GLOSSARY.map((g) => g.term)).size).toBe(GLOSSARY.length)
    expect(GLOSSARY.every((g) => g.meaning.trim() !== '')).toBe(true)
  })
})

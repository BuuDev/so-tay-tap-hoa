import { describe, expect, it } from 'vitest'
import { caretAfterGrouping, groupDigits, parseSum, type TypingUnit } from './index'

describe('AC-M groupDigits', () => {
  it.each([
    ['1660', '1.660'],
    ['500', '500'],
    ['1250000', '1.250.000'],
    ['500+1200', '500+1.200'],
    ['12500,5', '12.500,5'],
    ['1,2345', '1,2345'],
    ['1.660', '1.660'],
    ['16.60', '1.660'],
    ['1660+', '1.660+'],
    ['1', '1'],
    ['1000', '1.000'],
    ['', ''],
    ['abc', 'abc'],
    ['n', 'n'],
    ['1660+abc', '1.660+abc'],
  ])('%j -> %j', (text, grouped) => {
    expect(groupDigits(text)).toBe(grouped)
  })

  const valid: [TypingUnit, string][] = [
    [1000, '1660'],
    [1000, '500+1200'],
    [1000, '12500,5'],
    [1000, ' 500 + 3000 '],
    [1000, '1660+'],
    [1000, '16.60'],
    [1000, ''],
    [1, '1250000'],
    [1, '1250000+5000'],
    [1, '1.250.000'],
  ]
  it.each(valid)('keeps the value with unit %d for %j, and is idempotent', (unit, text) => {
    const grouped = groupDigits(text)
    expect(parseSum(grouped, unit)).toEqual(parseSum(text, unit))
    expect(parseSum(text, unit)).not.toBeNull()
    expect(groupDigits(grouped)).toBe(grouped)
  })
})

describe('AC-M caretAfterGrouping', () => {
  it.each([
    ['1660', 4, '1.660', 5],
    ['1660', 1, '1.660', 1],
    ['1660', 0, '1.660', 0],
    ['500', 3, '500', 3],
    ['1.6600', 6, '16.600', 6],
    ['91.660', 1, '91.660', 1],
  ])('(%j, %d, %j) -> %d', (typed, caret, grouped, result) => {
    expect(caretAfterGrouping(typed, caret, grouped)).toBe(result)
  })

  it('keeps the number of non-dot characters before the caret at every position', () => {
    const count = (text: string) => text.replaceAll('.', '').length
    for (const typed of ['1250000', '500+1200', '12.50000', '12500,5']) {
      const grouped = groupDigits(typed)
      for (let caret = 0; caret <= typed.length; caret++) {
        const moved = caretAfterGrouping(typed, caret, grouped)
        expect(count(grouped.slice(0, moved))).toBe(count(typed.slice(0, caret)))
      }
    }
  })
})

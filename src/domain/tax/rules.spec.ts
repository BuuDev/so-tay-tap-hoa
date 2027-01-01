// What may stand as the threshold and as a tax rate, and reading a rate as it is typed.
import { describe, expect, it } from 'vitest'
import { isTaxRate, isTaxThreshold, parseTaxRate } from './rules'

describe('isTaxThreshold', () => {
  it.each([1, 1_000_000_000])('takes %d', (value) => expect(isTaxThreshold(value)).toBe(true))
  it.each([0, -1, NaN, '1000', '', null, undefined])('refuses %j', (value) => {
    expect(isTaxThreshold(value)).toBe(false)
  })
})

describe('isTaxRate', () => {
  it.each([0, 0.5, 1, 100])('takes %d', (value) => expect(isTaxRate(value)).toBe(true))
  it.each([-0.1, 100.1, NaN, Infinity, '1', '', null, undefined])('refuses %j', (value) => {
    expect(isTaxRate(value)).toBe(false)
  })
})

describe('parseTaxRate', () => {
  it.each([
    ['0,5', 0.5],
    ['0.5', 0.5],
    ['1', 1],
    ['1,25', 1.25],
    ['0', 0],
    ['100', 100],
  ])('reads "%s" as %d', (text, rate) => expect(parseTaxRate(text)).toBe(rate))
  it.each(['', '   ', 'abc', '1a', '1,2,3', '-1', '100,1', '101'])('does not take "%s" for a rate', (text) => {
    expect(parseTaxRate(text)).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { formatNumber, formatVnd } from './money'

describe('money as it reads on screen', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1_000, '1.000'],
    [1_250_000, '1.250.000'],
    [1_000_000_000, '1.000.000.000'],
  ])('%i has a dot between thousands', (amount, shown) => {
    expect(formatNumber(amount)).toBe(shown)
    expect(formatVnd(amount)).toBe(`${shown} đ`)
  })
})

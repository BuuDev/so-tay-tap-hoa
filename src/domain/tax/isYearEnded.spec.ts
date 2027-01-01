import { describe, expect, it } from 'vitest'
import { isYearEnded } from './rules'

describe('isYearEnded', () => {
  it.each([
    [2026, '2026-12-31', false],
    [2026, '2027-01-01', true],
    [2026, '2026-01-01', false],
    [2026, '2030-06-15', true],
    [2026, '2025-12-31', false],
  ])('%i seen on %s: %s', (year, today, ended) => {
    expect(isYearEnded(year, today)).toBe(ended)
  })
})

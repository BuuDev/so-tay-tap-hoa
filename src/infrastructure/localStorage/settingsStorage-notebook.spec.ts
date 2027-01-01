// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, normalizeSettings } from '../../domain/settings/settings'
import { loadSettings, saveSettings } from './settingsStorage'

beforeEach(() => localStorage.clear())

describe('AC-I defaults', () => {
  it('has no notebook totals and types in thousands', () => {
    expect(DEFAULT_SETTINGS.notebookTotals).toEqual({})
    expect(DEFAULT_SETTINGS.typingUnit).toBe(1000)
  })
})

describe('AC-I normalizeSettings', () => {
  it.each([1, 1000])('accepts typingUnit %d', (typingUnit) => {
    expect(normalizeSettings({ typingUnit }).typingUnit).toBe(typingUnit)
  })
  it.each([0, 10, 100, -1, '1', null, undefined])('turns typingUnit %j into 1000', (typingUnit) => {
    expect(normalizeSettings({ typingUnit }).typingUnit).toBe(1000)
  })
  it('keeps only YYYY-MM keys with a positive number', () => {
    const notebookTotals = {
      '2026-01': 1,
      '2026-12': 5_000_000,
      '2026-02': 0,
      '2026-03': -1,
      '2026-04': '5',
      '2026-05': null,
      '2026-06': Number.NaN,
      '2026-7': 10,
      '26-08': 10,
      '2026-09-01': 10,
      abc: 10,
      '': 10,
    }
    expect(normalizeSettings({ notebookTotals }).notebookTotals).toEqual({ '2026-01': 1, '2026-12': 5_000_000 })
  })
  it.each([null, undefined, 'abc', 5])('defaults notebookTotals for %j', (notebookTotals) => {
    expect(normalizeSettings({ notebookTotals }).notebookTotals).toEqual({})
  })
  it('does not share notebookTotals with the defaults', () => {
    for (const data of [null, {}]) {
      const result = normalizeSettings(data)
      result.notebookTotals['2026-03'] = 1
      expect(DEFAULT_SETTINGS.notebookTotals).toEqual({})
    }
  })
})

describe('AC-I saveSettings / loadSettings', () => {
  it('round-trips both fields', () => {
    saveSettings({ ...DEFAULT_SETTINGS, typingUnit: 1, notebookTotals: { '2026-03': 5_000_000 } })
    expect(loadSettings()).toMatchObject({ typingUnit: 1, notebookTotals: { '2026-03': 5_000_000 } })
  })
})

// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import type { Entry } from '../../domain/revenue'
import { DEFAULT_SETTINGS, normalizeSettings, type Settings } from '../../domain/settings/settings'
import { loadEntries, saveEntries } from './entryStorage'
import { loadSettings, saveSettings } from './settingsStorage'

const custom: Settings = {
  ...DEFAULT_SETTINGS,
  threshold: 500_000_000,
  vatRate: 2,
  pitRate: 1,
  shopName: 'Tạp hoá Cô Ba',
  ownerName: 'Nguyễn Thị Ba',
  taxCode: '8123456789',
  address: '12 Chợ Lớn',
  fontScale: 'xlarge',
  lastBackup: '2026-12-01',
  taxSteps: { '2026': ['book', 'done'] },
}

// Breaks every stored value without depending on the key names.
const corrupt = (raw: string) => {
  for (const key of Object.keys(localStorage)) localStorage.setItem(key, raw)
}

beforeEach(() => localStorage.clear())

describe('AC-E DEFAULT_SETTINGS', () => {
  it('has the required defaults', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      threshold: 1_000_000_000,
      vatRate: 1,
      pitRate: 0.5,
      fontScale: 'large',
      shopName: '',
      ownerName: '',
      taxCode: '',
      address: '',
      taxSteps: {},
    })
  })
})

describe('AC-E normalizeSettings', () => {
  it.each([null, undefined, 'abc', 5, true])('returns the defaults for %j', (data) => {
    expect(normalizeSettings(data)).toEqual(DEFAULT_SETTINGS)
  })
  it('returns the defaults for an empty object', () => {
    expect(normalizeSettings({})).toEqual(DEFAULT_SETTINGS)
  })
  it('keeps valid settings', () => {
    expect(normalizeSettings(custom)).toEqual(custom)
  })
  it('keeps the valid part and defaults the rest', () => {
    expect(normalizeSettings({ shopName: 'A', threshold: -1, fontScale: 'huge' })).toEqual({
      ...DEFAULT_SETTINGS,
      shopName: 'A',
    })
  })
  it.each(['normal', 'large', 'xlarge'])('accepts fontScale %s', (fontScale) => {
    expect(normalizeSettings({ fontScale }).fontScale).toBe(fontScale)
  })
  it.each(['small', '', 2, null])('rejects fontScale %j', (fontScale) => {
    expect(normalizeSettings({ fontScale }).fontScale).toBe('large')
  })
  it.each([0, -1, '5', null, Number.NaN])('rejects threshold %j', (threshold) => {
    expect(normalizeSettings({ threshold }).threshold).toBe(1_000_000_000)
  })
  it('accepts the smallest whole threshold', () => {
    expect(normalizeSettings({ threshold: 1 }).threshold).toBe(1)
  })
  it.each([0, 100])('accepts rates of %d', (rate) => {
    expect(normalizeSettings({ vatRate: rate, pitRate: rate })).toMatchObject({ vatRate: rate, pitRate: rate })
  })
  it.each([-0.1, 100.1, '2', null, Number.NaN])('rejects a rate of %j', (rate) => {
    expect(normalizeSettings({ vatRate: rate, pitRate: rate })).toMatchObject({ vatRate: 1, pitRate: 0.5 })
  })
  it('drops non-text items from taxSteps', () => {
    expect(normalizeSettings({ taxSteps: { '2026': ['book', 1, null, 'done'], '2027': [] } }).taxSteps).toEqual({
      '2026': ['book', 'done'],
      '2027': [],
    })
  })
  it.each([null, 'abc', 5])('defaults taxSteps for %j', (taxSteps) => {
    expect(normalizeSettings({ taxSteps }).taxSteps).toEqual({})
  })
  it('does not share taxSteps with the defaults', () => {
    for (const data of [null, {}]) {
      const result = normalizeSettings(data)
      result.taxSteps['2026'] = ['book']
      expect(DEFAULT_SETTINGS.taxSteps).toEqual({})
    }
  })
})

describe('AC-E saveSettings / loadSettings', () => {
  it('returns the defaults when nothing is stored', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })
  it('round-trips', () => {
    saveSettings(custom)
    expect(loadSettings()).toEqual(custom)
  })
  it('returns the defaults for broken JSON', () => {
    saveSettings(custom)
    corrupt('{hỏng')
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })
})

describe('AC-E saveEntries / loadEntries', () => {
  const list: Entry[] = [
    { id: '1', date: '2026-01-15', amount: 100_000, method: 'cash', note: 'sáng' },
    { id: '2', date: '2026-03-31', amount: 5_000_000, method: 'transfer', note: '', scope: 'month' },
  ]
  it('is empty when nothing is stored', () => {
    expect(loadEntries()).toEqual([])
  })
  it('round-trips, keeping month totals', () => {
    saveEntries(list)
    expect(loadEntries()).toEqual(list)
  })
  it('round-trips an empty list', () => {
    saveEntries(list)
    saveEntries([])
    expect(loadEntries()).toEqual([])
  })
  it.each(['{hỏng', '{"foo":1}', 'null', '5'])('returns [] for broken data %s', (raw) => {
    saveEntries(list)
    corrupt(raw)
    expect(loadEntries()).toEqual([])
  })
})

describe('R7 installHintHidden on the device', () => {
  it('round-trips', () => {
    saveSettings({ ...DEFAULT_SETTINGS, installHintHidden: true })
    expect(loadSettings().installHintHidden).toBe(true)
  })
  it.each(['"true"', '1', 'null'])('reads a stored %s as false', (stored) => {
    saveSettings({ ...DEFAULT_SETTINGS, shopName: 'A', installHintHidden: true })
    for (const key of Object.keys(localStorage)) {
      const raw = localStorage.getItem(key) ?? ''
      expect(raw).toContain('"installHintHidden":true')
      localStorage.setItem(key, raw.replace('"installHintHidden":true', `"installHintHidden":${stored}`))
    }
    expect(loadSettings()).toMatchObject({ shopName: 'A', installHintHidden: false })
  })
})

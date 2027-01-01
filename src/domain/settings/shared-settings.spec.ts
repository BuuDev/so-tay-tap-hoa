import { describe, expect, it } from 'vitest'
import {
  joinSharedSettings,
  normalizeSettings,
  SHARED_KEYS,
  sharedSettings,
  sharedSettingsDiffer,
  type Settings,
} from './settings'

const settings = (over: Partial<Settings> = {}): Settings => ({ ...normalizeSettings(null), ...over })

describe('what is shared', () => {
  it.each(['shopName', 'threshold', 'vatRate', 'pitRate', 'daysOff', 'notebookTotals'] as const)(
    'AC-7 shares %s',
    (key) => {
      expect(SHARED_KEYS).toContain(key)
      expect(sharedSettings(settings())).toHaveProperty(key)
    },
  )
  it.each(['fontScale', 'typingUnit', 'lastBackup'])('AC-7 keeps %s on the device', (key) => {
    expect(sharedSettings(settings())).not.toHaveProperty(key)
  })
  it('AC-7 sees no difference between equal settings', () => {
    expect(sharedSettingsDiffer(settings(), settings())).toBe(false)
  })
  it('AC-7 sees no difference when only device preferences differ', () => {
    const other = settings({ fontScale: 'xlarge', typingUnit: 1, lastBackup: '2026-01-01' })
    expect(sharedSettingsDiffer(settings({ fontScale: 'normal' }), other)).toBe(false)
  })
  it.each<Partial<Settings>>([
    { shopName: 'A' },
    { ownerName: 'B' },
    { taxCode: '0123456789' },
    { address: 'C' },
    { threshold: 1 },
    { daysOff: ['2026-01-01'] },
    { notebookTotals: { '2026-01': 5 } },
  ])('AC-7 sees a difference for %j', (over) => {
    expect(sharedSettingsDiffer(settings(), settings(over))).toBe(true)
  })
})

describe('joining settings the first time', () => {
  const local = settings({
    shopName: 'Máy này',
    address: '',
    threshold: 111_000_000,
    vatRate: 2,
    pitRate: 3,
    daysOff: ['2026-01-02', '2026-01-01'],
    notebookTotals: { '2026-01': 10, '2026-02': 20 },
  })
  const account = settings({
    shopName: 'Tài khoản',
    address: 'Chợ Lớn',
    threshold: 222_000_000,
    vatRate: 4,
    pitRate: 5,
    daysOff: ['2026-01-02', '2026-01-03'],
    notebookTotals: { '2026-02': 99, '2026-03': 30 },
  })
  const joined = joinSharedSettings(local, sharedSettings(account))

  it('AC-7 unites the closed days without repeats', () => {
    expect([...joined.daysOff].sort()).toEqual(['2026-01-01', '2026-01-02', '2026-01-03'])
  })
  it('AC-7 fills notebook totals from both, this device first', () => {
    expect(joined.notebookTotals).toEqual({ '2026-01': 10, '2026-02': 20, '2026-03': 30 })
  })
  it('AC-7 fills empty shop details from each other, this device first', () => {
    expect(joined.shopName).toBe('Máy này')
    expect(joined.address).toBe('Chợ Lớn')
  })
  it('AC-7 takes the tax rates of the account', () => {
    expect(joined).toMatchObject({ threshold: 222_000_000, vatRate: 4, pitRate: 5 })
  })
  it('AC-7 R7 keeps the tax rates of this device when the account has set none', () => {
    const result = joinSharedSettings(local, { shopName: 'Tài khoản', address: 'Chợ Lớn' })
    expect(result).toMatchObject({ threshold: 111_000_000, vatRate: 2, pitRate: 3, address: 'Chợ Lớn' })
  })
  it('AC-7 R7 takes the rates the account has set and keeps the others', () => {
    expect(joinSharedSettings(local, { vatRate: 4 })).toMatchObject({ threshold: 111_000_000, vatRate: 4, pitRate: 3 })
  })
  it.each([null, undefined, {}])('AC-7 keeps this device as it is when the account has %j', (nothing) => {
    expect(joinSharedSettings(local, nothing)).toMatchObject({
      shopName: 'Máy này',
      address: '',
      threshold: 111_000_000,
      vatRate: 2,
      pitRate: 3,
      notebookTotals: { '2026-01': 10, '2026-02': 20 },
    })
    expect([...joinSharedSettings(local, nothing).daysOff].sort()).toEqual(['2026-01-01', '2026-01-02'])
  })
})

describe('R7 installHintHidden', () => {
  it('is false by default', () => {
    expect(normalizeSettings(null).installHintHidden).toBe(false)
    expect(normalizeSettings({}).installHintHidden).toBe(false)
  })
  it.each([true, false])('keeps %s', (installHintHidden) => {
    expect(normalizeSettings({ installHintHidden }).installHintHidden).toBe(installHintHidden)
  })
  it.each(['true', 1, null, {}, []])('takes %j as false', (installHintHidden) => {
    expect(normalizeSettings({ installHintHidden }).installHintHidden).toBe(false)
  })
  it('stays on the device', () => {
    const hidden = settings({ installHintHidden: true })
    expect(SHARED_KEYS).not.toContain('installHintHidden')
    expect(sharedSettings(hidden)).not.toHaveProperty('installHintHidden')
    expect(sharedSettingsDiffer(settings(), hidden)).toBe(false)
  })
})

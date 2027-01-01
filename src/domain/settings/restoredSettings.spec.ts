// Taking a restored backup back out of the settings: only what is still as the file left it goes back.
import { describe, expect, it } from 'vitest'
import { settingsWithoutRestored, SHOP_DETAILS, type RestorableSettings } from './restoredSettings'

const EMPTY: RestorableSettings = {
  shopName: '',
  ownerName: '',
  taxCode: '',
  address: '',
  daysOff: [],
  notebookTotals: {},
}
const DETAILS = { shopName: 'Cô Ba', ownerName: 'Trần Thị Ba', taxCode: '0123456789', address: '12 Lê Lợi' }
const BEFORE: RestorableSettings = { ...EMPTY, daysOff: ['2026-03-01'], notebookTotals: { '2026-02': 1_000 } }
/** What the restore wrote: closed days and totals as the whole list afterwards, details only where there were none. */
const RESTORED: Partial<RestorableSettings> = {
  ...DETAILS,
  daysOff: ['2026-03-01', '2026-03-07'],
  notebookTotals: { '2026-02': 1_000, '2026-03': 5_000_000 },
}
const AFTER: RestorableSettings = { ...BEFORE, ...RESTORED }

/** The settings once the restore is taken back, when they were `current` just before. */
const takenBack = (current: RestorableSettings, restored = RESTORED, before = BEFORE): RestorableSettings => ({
  ...current,
  ...settingsWithoutRestored(current, restored, before),
})

describe('taking a restore back out of the settings', () => {
  it('puts everything back as it was when nothing was changed since', () => {
    expect(takenBack(AFTER)).toEqual(BEFORE)
  })
  it.each(SHOP_DETAILS)('keeps the %s changed since, and takes the rest back', (key) => {
    expect(takenBack({ ...AFTER, [key]: 'mới' })).toEqual({ ...BEFORE, [key]: 'mới' })
  })
  it.each(SHOP_DETAILS)('does not bring back the %s emptied since', (key) => {
    expect(takenBack({ ...AFTER, [key]: '' })).toEqual(BEFORE)
  })
  it('leaves alone a detail the file did not fill in', () => {
    const before = { ...BEFORE, shopName: 'Tạp hoá Tư' }
    const { shopName: _shopName, ...restored } = RESTORED
    expect(takenBack({ ...before, ...restored }, restored, before)).toEqual(before)
  })
  it('keeps a notebook total changed or added since', () => {
    const notebookTotals = { '2026-02': 1_000, '2026-03': 6_000_000, '2026-04': 9 }
    expect(takenBack({ ...AFTER, notebookTotals })).toEqual({ ...BEFORE, notebookTotals })
  })
  it('does not bring back a notebook total taken away since, whoever wrote it', () => {
    expect(takenBack({ ...AFTER, notebookTotals: {} })).toEqual({ ...BEFORE, notebookTotals: {} })
  })
  it('keeps a day closed since', () => {
    const daysOff = ['2026-03-01', '2026-03-07', '2026-03-08']
    expect(takenBack({ ...AFTER, daysOff })).toEqual({ ...BEFORE, daysOff: ['2026-03-01', '2026-03-08'] })
  })
  it('does not bring back a closed day opened since, whoever closed it', () => {
    expect(takenBack({ ...AFTER, daysOff: [] })).toEqual({ ...BEFORE, daysOff: [] })
  })
  it('changes nothing when the file brought nothing', () => {
    const current = { ...AFTER, address: '5 Hai Bà Trưng' }
    expect(takenBack(current, {})).toEqual(current)
  })
  it('leaves what it was given as it was', () => {
    const given = structuredClone([AFTER, RESTORED, BEFORE] as const)
    settingsWithoutRestored(...given)
    expect(given).toEqual([AFTER, RESTORED, BEFORE])
  })
})

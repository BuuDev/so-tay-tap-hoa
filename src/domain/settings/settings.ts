import type { TypingUnit } from '../revenue/notebook'
import { DEFAULT_RULES, type TaxRules } from '../tax/rules'

export type FontScale = 'normal' | 'large' | 'xlarge'

export interface Settings extends TaxRules {
  shopName: string
  ownerName: string
  taxCode: string
  address: string
  fontScale: FontScale
  /** YYYY-MM-DD of the last time the book was sent or downloaded; '' when never. */
  lastBackup: string
  /** Steps of the tax guide already ticked, per year. */
  taxSteps: Record<string, string[]>
  /** The month total written in the paper notebook, per month ("YYYY-MM"), to compare against. */
  notebookTotals: Record<string, number>
  /** How figures are typed when copying the notebook in. */
  typingUnit: TypingUnit
  /** Days (YYYY-MM-DD) the shop was closed, so they do not count as days nobody wrote down. */
  daysOff: string[]
  /** The suggestion to put the app on the home screen was put aside on this device. */
  installHintHidden: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  ...DEFAULT_RULES,
  shopName: '',
  ownerName: '',
  taxCode: '',
  address: '',
  fontScale: 'large',
  lastBackup: '',
  taxSteps: {},
  notebookTotals: {},
  typingUnit: 1000,
  daysOff: [],
  installHintHidden: false,
}

const isText = (value: unknown): value is string => typeof value === 'string'
const isAmount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

/** Takes what is valid from saved settings and fills the rest with defaults. */
export function normalizeSettings(data: unknown): Settings {
  const settings: Settings = { ...DEFAULT_SETTINGS, taxSteps: {}, notebookTotals: {}, daysOff: [] }
  if (typeof data !== 'object' || data === null) return settings
  const v = data as Record<string, unknown>
  if (isText(v.shopName)) settings.shopName = v.shopName
  if (isText(v.ownerName)) settings.ownerName = v.ownerName
  if (isText(v.taxCode)) settings.taxCode = v.taxCode
  if (isText(v.address)) settings.address = v.address
  if (v.fontScale === 'normal' || v.fontScale === 'large' || v.fontScale === 'xlarge') {
    settings.fontScale = v.fontScale
  }
  if (isText(v.lastBackup)) settings.lastBackup = v.lastBackup
  if (isAmount(v.threshold) && v.threshold > 0) settings.threshold = v.threshold
  if (isAmount(v.vatRate) && v.vatRate <= 100) settings.vatRate = v.vatRate
  if (isAmount(v.pitRate) && v.pitRate <= 100) settings.pitRate = v.pitRate
  if (typeof v.taxSteps === 'object' && v.taxSteps !== null) {
    for (const [year, steps] of Object.entries(v.taxSteps)) {
      if (Array.isArray(steps)) settings.taxSteps[year] = steps.filter(isText)
    }
  }
  if (typeof v.notebookTotals === 'object' && v.notebookTotals !== null) {
    for (const [month, total] of Object.entries(v.notebookTotals)) {
      if (/^\d{4}-\d{2}$/.test(month) && isAmount(total) && total > 0) settings.notebookTotals[month] = total
    }
  }
  if (v.typingUnit === 1 || v.typingUnit === 1000) settings.typingUnit = v.typingUnit
  if (typeof v.installHintHidden === 'boolean') settings.installHintHidden = v.installHintHidden
  if (Array.isArray(v.daysOff)) {
    const days = v.daysOff.filter((day): day is string => isText(day) && /^\d{4}-\d{2}-\d{2}$/.test(day))
    settings.daysOff = [...new Set(days)].sort()
  }
  return settings
}

/** The part of the settings that describes the shop, and so is the same on every device of the account. */
export const SHARED_KEYS = [
  'shopName',
  'ownerName',
  'taxCode',
  'address',
  'threshold',
  'vatRate',
  'pitRate',
  'taxSteps',
  'notebookTotals',
  'daysOff',
] as const

export type SharedSettings = Pick<Settings, (typeof SHARED_KEYS)[number]>

/** Takes the shared part out of the settings, as a copy. */
export function sharedSettings(settings: Settings): SharedSettings {
  const all = normalizeSettings(settings)
  return Object.fromEntries(SHARED_KEYS.map((key) => [key, all[key]])) as SharedSettings
}

const sameShared = (a: SharedSettings, b: SharedSettings) => JSON.stringify(a) === JSON.stringify(b)

/** True when two settings describe the shop differently (font size and the like do not count). */
export function sharedSettingsDiffer(a: Settings, b: Settings): boolean {
  return !sameShared(sharedSettings(a), sharedSettings(b))
}

/**
 * The first time a device joins an account: closed days are added together, notebook totals and the
 * shop's details fill each other's gaps (this device first), and the tax rates come from the account.
 */
export function joinSharedSettings(local: Settings, remote: unknown): SharedSettings {
  const mine = sharedSettings(local)
  // A new account has nothing yet: this device's settings become the account's.
  if (typeof remote !== 'object' || remote === null) return mine
  const raw = remote as Record<string, unknown>
  const theirs = sharedSettings(normalizeSettings(remote))
  const taxSteps: Record<string, string[]> = { ...theirs.taxSteps }
  for (const [year, steps] of Object.entries(mine.taxSteps)) {
    taxSteps[year] = [...new Set([...(taxSteps[year] ?? []), ...steps])]
  }
  return {
    shopName: mine.shopName || theirs.shopName,
    ownerName: mine.ownerName || theirs.ownerName,
    taxCode: mine.taxCode || theirs.taxCode,
    address: mine.address || theirs.address,
    // The account's rates, where it has set any; an account that never did keeps this device's.
    threshold: 'threshold' in raw ? theirs.threshold : mine.threshold,
    vatRate: 'vatRate' in raw ? theirs.vatRate : mine.vatRate,
    pitRate: 'pitRate' in raw ? theirs.pitRate : mine.pitRate,
    taxSteps,
    notebookTotals: { ...theirs.notebookTotals, ...mine.notebookTotals },
    daysOff: [...new Set([...mine.daysOff, ...theirs.daysOff])].sort(),
  }
}

import type { YearSummary } from '../revenue/summary'

export interface TaxRules {
  /** Yearly revenue up to and including this amount pays neither VAT nor personal income tax. */
  threshold: number
  /** VAT, percent of revenue, for selling goods. */
  vatRate: number
  /** Personal income tax, percent of the revenue above the threshold, for selling goods. */
  pitRate: number
}

/** Nghị định 68/2026/NĐ-CP as amended by Nghị định 141/2026/NĐ-CP; rates for retail of goods. */
export const DEFAULT_RULES: TaxRules = {
  threshold: 1_000_000_000,
  vatRate: 1,
  pitRate: 0.5,
}

/** A yearly revenue that can stand as the threshold. */
export function isTaxThreshold(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/** A tax rate is a percentage: 0 to 100. */
export function isTaxRate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100
}

/** A tax rate as typed, with a comma or a dot ("0,5"); null when it is not one. */
export function parseTaxRate(text: string): number | null {
  const value = Number(text.replace(',', '.'))
  return text.trim() !== '' && isTaxRate(value) ? value : null
}

export interface ThresholdStatus {
  /** 0..100, how far the year's revenue is towards the threshold. */
  percent: number
  /** How much more can be sold before crossing; 0 once crossed. */
  remaining: number
  exceeded: boolean
  /** Within 20% of the threshold but not over it. */
  near: boolean
}

export function thresholdStatus(total: number, threshold: number): ThresholdStatus {
  if (threshold <= 0) return { percent: 100, remaining: 0, exceeded: total > 0, near: false }
  const exceeded = total > threshold
  return {
    percent: Math.min(100, Math.round((total / threshold) * 100)),
    remaining: Math.max(0, threshold - total),
    exceeded,
    near: !exceeded && total >= threshold * 0.8,
  }
}

export interface TaxEstimate {
  vat: number
  pit: number
  total: number
}

/** Rough tax for the year, whole VND. Nothing is due at or below the threshold. */
export function estimateTax(total: number, rules: TaxRules): TaxEstimate {
  if (total <= rules.threshold) return { vat: 0, pit: 0, total: 0 }
  const vat = Math.round((total * rules.vatRate) / 100)
  const pit = Math.round(((total - rules.threshold) * rules.pitRate) / 100)
  return { vat, pit, total: vat + pit }
}

/** The quarter (1..4) in which the running total of the year first goes over the threshold, or null. */
export function crossingQuarter(summary: YearSummary, threshold: number): number | null {
  let running = 0
  for (let q = 0; q < 4; q++) {
    running += summary.quarters[q] ?? 0
    if (running > threshold) return q + 1
  }
  return null
}

/** A year's revenue is final only once the year is over; before that it can still go over the threshold. */
export function isYearEnded(year: number, today: string): boolean {
  return year < Number(today.slice(0, 4))
}

/** Revenue of year N is reported by 31 January of year N + 1. */
export function declarationDeadline(year: number): string {
  return `${year + 1}-01-31`
}

/** Whole days from `from` to `to` (both YYYY-MM-DD); negative once `to` has passed. */
export function daysBetween(from: string, to: string): number {
  const parse = (date: string) => {
    const [y, m, d] = date.split('-').map(Number) as [number, number, number]
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((parse(to) - parse(from)) / 86_400_000)
}

/**
 * The year whose revenue should be reported now: in January the year just ended,
 * otherwise the current year (still being written).
 */
export function reportingYear(today: string): number {
  const year = Number(today.slice(0, 4))
  return today.slice(5, 7) === '01' ? year - 1 : year
}

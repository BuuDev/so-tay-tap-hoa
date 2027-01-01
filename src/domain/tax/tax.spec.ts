import { describe, expect, it } from 'vitest'
import { summarizeYear, type Entry } from '../revenue'
import {
  crossingQuarter,
  daysBetween,
  declarationDeadline,
  DEFAULT_RULES,
  estimateTax,
  reportingYear,
  thresholdStatus,
} from './index'

const BILLION = 1_000_000_000

const summaryOf = (...rows: [string, number][]) =>
  summarizeYear(
    rows.map(([date, amount], i): Entry => ({ id: String(i), date, amount, method: 'cash', note: '' })),
    2026,
  )

describe('AC-C DEFAULT_RULES', () => {
  it('is 1 billion, 1% VAT, 0.5% PIT', () => {
    expect(DEFAULT_RULES).toEqual({ threshold: BILLION, vatRate: 1, pitRate: 0.5 })
  })
})

describe('AC-C thresholdStatus', () => {
  it.each([
    [0, 0, BILLION, false, false],
    [BILLION / 2, 50, BILLION / 2, false, false],
    [799_999_999, 80, 200_000_001, false, false],
    [800_000_000, 80, 200_000_000, false, true],
    [BILLION, 100, 0, false, true],
    [BILLION + 1, 100, 0, true, false],
    [2 * BILLION, 100, 0, true, false],
  ])('total %d', (total, percent, remaining, exceeded, near) => {
    expect(thresholdStatus(total, BILLION)).toEqual({ percent, remaining, exceeded, near })
  })
  it('rounds the percent', () => {
    expect(thresholdStatus(1, 3).percent).toBe(33)
    expect(thresholdStatus(2, 3).percent).toBe(67)
  })
})

describe('AC-C estimateTax', () => {
  it.each([0, 500_000_000, BILLION])('owes nothing at %d', (total) => {
    expect(estimateTax(total, DEFAULT_RULES)).toEqual({ vat: 0, pit: 0, total: 0 })
  })
  it('taxes all revenue for VAT and only the excess for PIT', () => {
    expect(estimateTax(2 * BILLION, DEFAULT_RULES)).toEqual({ vat: 20_000_000, pit: 5_000_000, total: 25_000_000 })
  })
  it('returns whole dong just above the threshold', () => {
    const tax = estimateTax(BILLION + 1, DEFAULT_RULES)
    expect(Number.isInteger(tax.vat)).toBe(true)
    expect(Number.isInteger(tax.pit)).toBe(true)
    expect(Math.abs(tax.vat - 10_000_000)).toBeLessThanOrEqual(1)
    expect(tax.pit).toBeGreaterThanOrEqual(0)
    expect(tax.pit).toBeLessThanOrEqual(1)
    expect(tax.total).toBe(tax.vat + tax.pit)
  })
  it('follows the rules passed in', () => {
    expect(estimateTax(300, { threshold: 100, vatRate: 10, pitRate: 5 })).toEqual({ vat: 30, pit: 10, total: 40 })
  })
})

describe('AC-C crossingQuarter', () => {
  it('is null with no revenue', () => {
    expect(crossingQuarter(summaryOf(), BILLION)).toBeNull()
  })
  it('is null when the year only reaches the threshold exactly', () => {
    expect(crossingQuarter(summaryOf(['2026-02-01', BILLION]), BILLION)).toBeNull()
  })
  it.each([
    ['2026-03-31', 1],
    ['2026-04-01', 2],
    ['2026-09-30', 3],
    ['2026-12-31', 4],
  ])('a single sale above the threshold on %s is quarter %d', (date, quarter) => {
    expect(crossingQuarter(summaryOf([date, BILLION + 1]), BILLION)).toBe(quarter)
  })
  it('uses the running total and returns the first quarter that exceeds', () => {
    const summary = summaryOf(
      ['2026-01-10', 600_000_000],
      ['2026-05-10', 400_000_000],
      ['2026-08-10', 1],
      ['2026-11-10', 5_000_000],
    )
    expect(crossingQuarter(summary, BILLION)).toBe(3)
  })
})

describe('AC-C deadlines', () => {
  it('declarationDeadline is 31/01 of the next year', () => {
    expect(declarationDeadline(2026)).toBe('2027-01-31')
  })
  it.each([
    ['2027-01-01', '2027-01-31', 30],
    ['2027-01-31', '2027-01-31', 0],
    ['2027-02-01', '2027-01-31', -1],
    ['2026-12-31', '2027-01-01', 1],
    ['2028-02-28', '2028-03-01', 2],
  ])('daysBetween(%s, %s) = %d', (from, to, days) => {
    expect(daysBetween(from, to)).toBe(days)
  })
  it.each([
    ['2027-01-01', 2026],
    ['2027-01-15', 2026],
    ['2027-01-31', 2026],
    ['2027-02-01', 2027],
    ['2027-12-31', 2027],
  ])('reportingYear(%s) = %d', (today, year) => {
    expect(reportingYear(today)).toBe(year)
  })
})

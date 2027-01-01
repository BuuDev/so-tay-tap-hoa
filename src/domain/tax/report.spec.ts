// How far a year is with its report, and the step to work on.
import { describe, expect, it } from 'vitest'
import { DONE_STEP, revenueNoticeGuide } from './guide'
import { currentStep, isYearReported, reportStage, toggleTaxStep } from './report'

const STEPS = revenueNoticeGuide({ year: 2026, total: 1_000, taxCode: '', emptyMonths: [] })
const IDS = STEPS.map((step) => step.id)
const THRESHOLD = 1_000_000_000

describe('toggleTaxStep', () => {
  it('ticks a step of one year and leaves the other years', () => {
    expect(toggleTaxStep({ '2025': ['book'] }, 2026, 'book')).toEqual({ '2025': ['book'], '2026': ['book'] })
    expect([...(toggleTaxStep({ '2026': ['book'] }, 2026, 'fill')['2026'] ?? [])].sort()).toEqual(['book', 'fill'])
  })
  it('unticks a ticked one', () => {
    expect(toggleTaxStep({ '2026': ['book', 'fill'] }, 2026, 'book')['2026']).toEqual(['fill'])
    expect(toggleTaxStep({ '2026': ['book'] }, 2026, 'book')['2026'] ?? []).toEqual([])
  })
  it('does not change what it was given', () => {
    const ticked = { '2026': ['book'] }
    toggleTaxStep(ticked, 2026, 'fill')
    toggleTaxStep(ticked, 2026, 'book')
    expect(ticked).toEqual({ '2026': ['book'] })
  })
})

describe('isYearReported', () => {
  it('goes by the last step of that year alone', () => {
    expect(isYearReported({ '2026': [DONE_STEP] }, 2026)).toBe(true)
    expect(isYearReported({ '2026': IDS.filter((id) => id !== DONE_STEP) }, 2026)).toBe(false)
    expect(isYearReported({ '2025': [DONE_STEP] }, 2026)).toBe(false)
    expect(isYearReported({}, 2026)).toBe(false)
  })
})

describe('reportStage', () => {
  const stage = (today: string, total = 1_000, ticked: Record<string, string[]> = {}) =>
    reportStage({ year: 2026, total, threshold: THRESHOLD, ticked, today })

  it.each([
    ['2026-06-15', 'too-early'],
    ['2026-12-31', 'too-early'],
    ['2027-01-01', 'due'],
    ['2027-01-31', 'due'],
    ['2027-02-01', 'overdue'],
    ['2028-06-01', 'overdue'],
  ])('on %s is %s', (today, expected) => expect(stage(today)).toBe(expected))

  it.each(['2026-06-15', '2027-01-10', '2027-03-01'])('is over from 1 đồng past the threshold, on %s', (today) => {
    expect(stage(today, THRESHOLD + 1)).toBe('over')
    expect(stage(today, THRESHOLD)).not.toBe('over')
  })
  it.each(['2027-01-10', '2027-03-01'])('is reported once ticked, on %s', (today) => {
    expect(stage(today, 1_000, { '2026': [DONE_STEP] })).toBe('reported')
    expect(stage(today, 1_000, { '2025': [DONE_STEP] })).not.toBe('reported')
  })
})

describe('currentStep', () => {
  it.each(['too-early', 'due', 'overdue'] as const)('is the first step not ticked when %s', (stage) => {
    expect(currentStep(stage, STEPS, [])?.id).toBe(IDS[0])
    expect(currentStep(stage, STEPS, [IDS[0]!])?.id).toBe(IDS[1])
  })
  it('goes back to a step that was skipped', () => {
    expect(currentStep('due', STEPS, [IDS[0]!, IDS[2]!])?.id).toBe(IDS[1])
  })
  it.each(['reported', 'over'] as const)('is none when %s', (stage) => {
    expect(currentStep(stage, STEPS, [])).toBeNull()
  })
  it('is none when every step is ticked', () => {
    expect(currentStep('due', STEPS, IDS)).toBeNull()
  })
})

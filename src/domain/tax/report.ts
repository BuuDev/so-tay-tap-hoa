import { DONE_STEP, type GuideStep } from './guide'
import { daysBetween, declarationDeadline, isYearEnded, thresholdStatus } from './rules'

/** The steps of the tax guide already ticked, per year, as the settings keep them. */
export type TickedSteps = Record<string, string[]>

/** The same ticks with one step of one year ticked, or unticked when it was. */
export function toggleTaxStep(ticked: TickedSteps, year: number, step: string): TickedSteps {
  const before = ticked[String(year)] ?? []
  const after = before.includes(step) ? before.filter((id) => id !== step) : [...before, step]
  return { ...ticked, [String(year)]: after }
}

/** The person ticked off that this year's revenue has been reported. */
export function isYearReported(ticked: TickedSteps, year: number): boolean {
  return (ticked[String(year)] ?? []).includes(DONE_STEP)
}

/**
 * How a year stands with its report:
 * - reported: done, nothing left to do.
 * - over: past the threshold, so tax is due and the yearly report no longer fits.
 * - too-early: the year is still going; its report is sent once it has ended.
 * - due, overdue: to be reported now, before or after the deadline.
 */
export type ReportStage = 'reported' | 'over' | 'too-early' | 'due' | 'overdue'

export function reportStage(input: {
  year: number
  total: number
  threshold: number
  ticked: TickedSteps
  today: string
}): ReportStage {
  const { year, total, threshold, ticked, today } = input
  if (isYearReported(ticked, year)) return 'reported'
  if (thresholdStatus(total, threshold).exceeded) return 'over'
  if (!isYearEnded(year, today)) return 'too-early'
  return daysBetween(today, declarationDeadline(year)) >= 0 ? 'due' : 'overdue'
}

/** The step to work on now: the first one not ticked. Null when the yearly report is done or does not fit. */
export function currentStep(stage: ReportStage, steps: GuideStep[], ticked: string[]): GuideStep | null {
  if (stage === 'reported' || stage === 'over') return null
  return steps.find((step) => !ticked.includes(step.id)) ?? null
}

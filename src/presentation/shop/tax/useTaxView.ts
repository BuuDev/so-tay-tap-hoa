import { computed, nextTick, onMounted, type ComputedRef, type Ref } from 'vue'
import {
  copyText,
  deliverFile,
  entries,
  notify,
  printPage,
  settings,
  today,
  updateSettings,
  viewYear,
} from '../../../composition/shop'
import { emptyMonths, summarizeYear, toCsv } from '../../../domain/revenue'
import {
  crossingQuarter,
  currentStep,
  daysBetween,
  declarationDeadline,
  DONE_STEP,
  estimateTax,
  formFieldGuide,
  isYearEnded,
  reportingYear,
  reportStage,
  revenueNoticeGuide,
  thresholdStatus,
  toggleTaxStep,
  type GuideValue,
  type FormSection,
  type GuideStep,
  type TaxEstimate,
} from '../../../domain/tax'
import { openPart } from '../shared/openPart'
import { foldBox, showBox, stepBox } from './showBox'
import { LEDGER_TEXTS, STAGE_NOTICES, TAX_TEXTS, type StageNotice } from './tax.texts'
import type { Settings } from '../../../domain/settings/settings'

export interface TaxViewModel {
  year: Ref<number>
  settings: Settings
  total: ComputedRef<number>
  over: ComputedRef<boolean>
  estimate: ComputedRef<TaxEstimate>
  crossing: ComputedRef<number | null>
  notices: ComputedRef<StageNotice[]>
  missing: ComputedRef<number[]>
  steps: ComputedRef<GuideStep[]>
  formSections: ComputedRef<FormSection[]>
  ticked: ComputedRef<string[]>
  current: ComputedRef<GuideStep | null>
  next: ComputedRef<{ step: GuideStep; number: number } | null>
  toggleStep: (id: string) => Promise<void>
  copy: (value: GuideValue) => Promise<void>
  print: () => void
  exportExcel: () => Promise<void>
}

/** The year on screen: its revenue, where its report stands, and the guide for sending it. */
export function useTaxView(): TaxViewModel {
  const currentYear = computed(() => Number(today.value.slice(0, 4)))

  // In January the year to report is the one that just ended; open on it.
  onMounted(() => {
    const target = reportingYear(today.value)
    if (viewYear.value === currentYear.value && target !== currentYear.value) viewYear.value = target
  })

  const summary = computed(() => summarizeYear(entries.value, viewYear.value))
  const total = computed(() => summary.value.total)
  const over = computed(() => thresholdStatus(total.value, settings.threshold).exceeded)
  const estimate = computed(() => estimateTax(total.value, settings))
  const crossing = computed(() => crossingQuarter(summary.value, settings.threshold))

  const stage = computed(() =>
    reportStage({
      year: viewYear.value,
      total: total.value,
      threshold: settings.threshold,
      ticked: settings.taxSteps,
      today: today.value,
    }),
  )
  const notices = computed(() => {
    const deadline = declarationDeadline(viewYear.value)
    return STAGE_NOTICES[stage.value]({
      year: viewYear.value,
      threshold: settings.threshold,
      deadline,
      daysLeft: daysBetween(today.value, deadline),
    })
  })

  const missing = computed(() => {
    const until = isYearEnded(viewYear.value, today.value) ? 12 : Number(today.value.slice(5, 7))
    return emptyMonths(summary.value, until)
  })
  const figures = computed(() => ({ year: viewYear.value, total: total.value, taxCode: settings.taxCode }))
  const steps = computed(() => revenueNoticeGuide({ ...figures.value, emptyMonths: missing.value }))
  const formSections = computed(() => formFieldGuide(figures.value))
  const ticked = computed(() => settings.taxSteps[String(viewYear.value)] ?? [])

  const current = computed(() => currentStep(stage.value, steps.value, ticked.value))
  /** What to do next, once it is time to report. */
  const next = computed(() => {
    if (!current.value || (stage.value !== 'due' && stage.value !== 'overdue')) return null
    return { step: current.value, number: steps.value.indexOf(current.value) + 1 }
  })

  /** Ticking a step folds it, so the screen moves on with the person instead of leaving them further down. */
  async function toggleStep(id: string) {
    const movesOn = id === current.value?.id || id === DONE_STEP
    updateSettings({ taxSteps: toggleTaxStep(settings.taxSteps, viewYear.value, id) })
    if (!movesOn || !ticked.value.includes(id)) return
    await nextTick()
    // One opened by hand does not fold by itself.
    foldBox(stepBox(id))
    if (current.value) showBox(stepBox(current.value.id))
    else window.scrollTo({ top: 0 })
  }

  /** A figure the shop has not given yet leads to where it is given. */
  async function copy(value: GuideValue) {
    if (value.copy === '') return void openPart('settings', 'shopDetails')
    if (await copyText(value.copy)) notify('ok', TAX_TEXTS.copied(value.label))
    else notify('error', TAX_TEXTS.notCopied)
  }

  function print() {
    printPage()
  }

  async function exportExcel() {
    const year = viewYear.value
    const csv = toCsv(entries.value, year)
    const result = await deliverFile(`doanh-thu-${year}.csv`, csv, 'text/csv', LEDGER_TEXTS.fileTitle(year))
    if (result === 'downloaded') notify('ok', LEDGER_TEXTS.downloaded)
    else if (result === 'failed') notify('error', LEDGER_TEXTS.failed)
  }

  return {
    year: viewYear,
    settings,
    total,
    over,
    estimate,
    crossing,
    notices,
    missing,
    steps,
    formSections,
    ticked,
    current,
    next,
    toggleStep,
    copy,
    print,
    exportExcel,
  }
}

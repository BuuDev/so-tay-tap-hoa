import { ref, type Ref } from 'vue'
import { DEFAULT_RULES, isTaxThreshold, parseTaxRate, type TaxRules } from '../../../domain/tax'

export interface TaxRulesModel {
  threshold: Ref<number>
  vatRate: Ref<string>
  pitRate: Ref<string>
  read: () => TaxRules | null
  reset: () => void
}

/** With a comma, as the words around the box write it; `parseTaxRate` reads both. */
const rateText = (rate: number) => rate.toLocaleString('vi-VN', { maximumFractionDigits: 10 })

/** The tax rules while they are typed. */
export function useTaxRules(saved: TaxRules): TaxRulesModel {
  const threshold = ref(saved.threshold)
  const vatRate = ref(rateText(saved.vatRate))
  const pitRate = ref(rateText(saved.pitRate))

  /** What was typed, or null when any of it cannot be a threshold or a rate. */
  function read(): TaxRules | null {
    const vat = parseTaxRate(vatRate.value)
    const pit = parseTaxRate(pitRate.value)
    if (!isTaxThreshold(threshold.value) || vat === null || pit === null) return null
    return { threshold: threshold.value, vatRate: vat, pitRate: pit }
  }

  function reset() {
    threshold.value = DEFAULT_RULES.threshold
    vatRate.value = rateText(DEFAULT_RULES.vatRate)
    pitRate.value = rateText(DEFAULT_RULES.pitRate)
  }

  return { threshold, vatRate, pitRate, read, reset }
}

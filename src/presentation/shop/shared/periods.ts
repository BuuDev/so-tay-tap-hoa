import { computed } from 'vue'
import { today, viewMonth, viewYear } from '../../../composition/shop'
import { addMonths, monthOf, yearOf } from '../../../domain/revenue'

/** The month or year a screen shows, with the way to the ones before and after it. */
export interface Period {
  label: string
  /** For the bar at the top of a phone, where the whole of `label` has no room. */
  shortLabel: string
  prevLabel: string
  nextLabel: string
  /** Nothing after the running month or year: it has not been yet. */
  atEnd: boolean
  move: (by: 1 | -1) => void
}

export const monthPeriod = computed<Period>(() => {
  const [month, year] = [monthOf(viewMonth.value), yearOf(viewMonth.value)]
  return {
    label: `Tháng ${month} năm ${year}`,
    shortLabel: `Tháng ${month}/${year}`,
    prevLabel: 'Tháng trước',
    nextLabel: 'Tháng sau',
    atEnd: viewMonth.value >= today.value.slice(0, 7),
    move: (by) => (viewMonth.value = addMonths(viewMonth.value, by)),
  }
})

export const yearPeriod = computed<Period>(() => ({
  label: `Năm ${viewYear.value}`,
  shortLabel: `Năm ${viewYear.value}`,
  prevLabel: 'Năm trước',
  nextLabel: 'Năm sau',
  atEnd: viewYear.value >= yearOf(today.value),
  move: (by) => (viewYear.value += by),
}))

/** The same year, as the Tax screen calls it: what is reported there is one whole year. */
export const taxPeriod = computed<Period>(() => ({
  ...yearPeriod.value,
  label: `Kê khai thuế năm ${viewYear.value}`,
  shortLabel: `Kê khai ${viewYear.value}`,
}))

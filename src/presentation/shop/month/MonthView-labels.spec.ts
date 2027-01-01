// @vitest-environment happy-dom
// The line that counts the days of a month, on the calendar and in the copying table, and figures in full.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'

enableAutoUnmount(afterEach)

const entry = (date: string, amount = 100_000): Entry => ({ id: date, date, amount, method: 'cash', note: '' })

const load = async (mode: 'calendar' | 'notebook', book: Entry[], daysOff: string[] = []) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  store.updateSettings({ daysOff })
  store.monthMode.value = mode
  const wrapper = mount((await import('./MonthView.vue')).default, { attachTo: document.body })
  return { wrapper, text: wrapper.text().replace(/\s+/g, ' ').replace(/ ,/g, ',') }
}

// Today is 4 March 2026, so four days of the month count.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 4, 12))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

const [D1, D2, D3, D4] = ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-04'] as const
const CASES: [string, string[], string[], string][] = [
  ['all three parts', [D1], [D2], 'ghi 1 ngày, nghỉ 1 ngày, còn thiếu 2 ngày'],
  ['no closed days', [D1], [], 'ghi 1 ngày, còn thiếu 3 ngày'],
  ['no missing days', [D1, D2, D3], [D4], 'ghi 3 ngày, nghỉ 1 ngày'],
  ['only written days', [D1, D2, D3, D4], [], 'ghi 4 ngày'],
  ['nothing written', [], [], 'ghi 0 ngày, còn thiếu 4 ngày'],
]

describe('the count of days leaves out what is 0', () => {
  it.each(CASES)('on the calendar with %s', async (_name, written, off, line) => {
    const { text } = await load(
      'calendar',
      written.map((date) => entry(date)),
      off,
    )
    expect(text).toContain(`Trong 4 ngày đã qua: ${line}.`)
  })
  it.each(CASES)('in the copying table with %s', async (_name, written, off, line) => {
    const { wrapper } = await load(
      'notebook',
      written.map((date) => entry(date)),
      off,
    )
    const counted = wrapper.get('.totals').text().replace(/\s+/g, ' ').replace(/ ,/g, ',')
    expect(counted.match(/ghi \d+ ngày(, (nghỉ|còn thiếu) \d+ ngày)*/)?.[0]).toBe(line)
    expect(counted).not.toMatch(/(nghỉ|thiếu) 0/)
  })
})

describe('the list of days', () => {
  it.each([
    [1_250_000, '1.250.000 đ'],
    [12_000_000, '12.000.000 đ'],
    [999, '999 đ'],
  ])('shows %i in full', async (amount, shown) => {
    const { wrapper } = await load('calendar', [entry(D2, amount)])
    const rows = wrapper.findAll('.day-row')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.text()).toContain('Thứ hai, ngày 2')
    expect(rows[0]?.get('.money').text()).toBe(shown)
    expect(wrapper.text()).not.toContain('triệu')
  })
})

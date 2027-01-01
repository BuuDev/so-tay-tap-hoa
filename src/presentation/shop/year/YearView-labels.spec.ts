// @vitest-environment happy-dom
// The 12-month table: "Chưa ghi" only for a started month whose total is 0, and figures in full.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const daily = (date: string, amount: number, method: Entry['method'] = 'cash'): Entry => ({
  id: `${date}-${method}`,
  date,
  amount,
  method,
  note: '',
})
const wholeMonth = (yearMonth: string, lastDay: string, amount: number): Entry => ({
  id: `thang-${yearMonth}-cash`,
  date: `${yearMonth}-${lastDay}`,
  amount,
  method: 'cash',
  note: '',
  scope: 'month',
})

const load = async (book: Entry[] = [], notebookTotals: Record<string, number> = {}) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  store.updateSettings({ notebookTotals })
  const YearView = (await import('./YearView.vue')).default
  const wrapper = mount(YearView, { attachTo: document.body })
  await flushPromises()
  const line = (month: number) => {
    const found = wrapper
      .findAll('li')
      .filter((li) => li.find('strong').exists() && li.get('strong').text() === `Tháng ${month}`)
    if (found.length !== 1) throw new Error(`${found.length} rows for month ${month}`)
    return found[0]!
  }
  // \s takes in the spaces that do not break, too.
  const row = (month: number) => line(month).text().replace(/\s+/g, ' ')
  const buttons = (month: number) =>
    line(month)
      .findAll('button')
      .map((b) => b.text())
  const press = async (month: number, name: string) => {
    const button = line(month)
      .findAll('button')
      .find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}" for month ${month}`)
    await button.trigger('click')
    await flushPromises()
  }
  return { store, wrapper, row, buttons, press }
}

// Today is 10 March 2026: January and February are past, March is running, April on is to come.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('"Chưa ghi" in the 12-month table', () => {
  it.each([
    ['a past month', 2, [daily('2026-02-05', 250_000), daily('2026-02-06', 100_000, 'transfer')], '350.000'],
    ['the running month', 3, [daily('2026-03-09', 250_000)], '250.000'],
    ['a month with only 1 đồng', 1, [daily('2026-01-31', 1)], '1 đ'],
  ])('is not shown with daily entries in %s', async (_name, month, book, money) => {
    const { row } = await load(book)
    expect(row(month)).toContain(money)
    expect(row(month)).not.toContain('Chưa ghi')
  })

  it('is not shown for a month with only a whole-month total', async () => {
    const { row } = await load([wholeMonth('2026-02', '28', 5_000_000)])
    expect(row(2)).toContain('5.000.000')
    expect(row(2)).not.toContain('Chưa ghi')
  })

  it.each([
    ['a past month', 1],
    ['the running month', 3],
  ])('is shown for %s with a total of 0', async (_name, month) => {
    const { row } = await load([daily('2026-02-05', 250_000)])
    expect(row(month)).toContain('Chưa ghi')
  })

  it('is shown for every month of an empty past year', async () => {
    const { wrapper, row } = await load()
    await wrapper.get('button[aria-label="Năm trước"]').trigger('click')
    for (let month = 1; month <= 12; month++) expect(row(month)).toContain('Chưa ghi')
  })

  it('is not shown for months still to come', async () => {
    const { row } = await load()
    for (let month = 4; month <= 12; month++) expect(row(month)).not.toContain('Chưa ghi')
  })
})

describe('the figures in the 12-month table', () => {
  it('are in full: cash, transfer and total', async () => {
    const { wrapper, row } = await load([daily('2026-02-05', 12_345_678), daily('2026-02-06', 1_200_000, 'transfer')])
    expect(row(2)).toContain('Tiền mặt 12.345.678 đ')
    expect(row(2)).toContain('chuyển khoản 1.200.000 đ')
    expect(row(2)).toContain('13.545.678 đ')
    expect(wrapper.get('.list').text()).not.toMatch(/triệu|nghìn/)
  })
})

describe('a month next to the total of the paper notebook', () => {
  const COPY = 'Chép sổ tay'
  const BOOK = [daily('2026-01-05', 1_000_000), daily('2026-02-05', 5_000_000)]

  it.each([
    ['more than the notebook', 4_430_500, 'Nhiều hơn sổ tay 569.500 đ', 'Ít hơn'],
    ['less than the notebook', 5_000_001, 'Ít hơn sổ tay 1 đ', 'Nhiều hơn'],
  ])('with %s says by how much, and offers to copy it in', async (_name, total, said, unsaid) => {
    const { row, buttons } = await load(BOOK, { '2026-02': total })
    expect(row(2)).toContain(said)
    expect(row(2)).not.toContain(unsaid)
    expect(row(2)).not.toContain('Khớp')
    expect(buttons(2)).toContain(COPY)
  })
  it('offers nothing to copy when they match', async () => {
    const { row, buttons } = await load(BOOK, { '2026-02': 5_000_000 })
    expect(row(2)).toContain('Khớp sổ tay')
    expect(row(2)).not.toMatch(/hơn sổ tay/)
    expect(buttons(2)).not.toContain(COPY)
  })
  it('compares nothing, and offers nothing to copy, without a total of that month', async () => {
    const { row, buttons } = await load(BOOK, { '2026-02': 1 })
    expect(row(1)).not.toMatch(/sổ tay/i)
    expect(buttons(1)).not.toContain(COPY)
  })
  it.each([1, 2])('"Chép sổ tay" opens the table for copying of month %i', async (month) => {
    const { store, press } = await load(BOOK, { '2026-01': 7, '2026-02': 7 })
    await press(month, COPY)
    expect(store.view.value).toBe('month')
    expect(store.monthMode.value).toBe('notebook')
    expect(store.viewMonth.value).toBe(`2026-0${month}`)
  })
})

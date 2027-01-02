// @vitest-environment happy-dom
// The chart of the year is a picture: read out as one, with nothing in it to press.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'
import { CHART } from './year.texts'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const entry = (date: string, amount: number): Entry => ({ id: date, date, amount, method: 'cash', note: '' })
const BOOK = [entry('2026-01-05', 1_000_000), entry('2026-02-05', 5_000_000), entry('2026-03-05', 3_000_000)]

const load = async (book: Entry[]) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries(book, 'ok')
  store.view.value = 'year'
  const wrapper = mount((await import('./YearView.vue')).default, { attachTo: document.body })
  await flushPromises()
  const card = () => {
    const found = wrapper.findAll('.base-card').find((c) => c.text().includes(CHART.title))
    if (!found) throw new Error('No card with the chart')
    return found
  }
  return { store, wrapper, card }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('the chart of the year', () => {
  it('is one picture, and its name says where the figures are', async () => {
    const pictures = (await load(BOOK)).card().findAll('[role="img"]')
    expect(pictures.map((p) => p.attributes('aria-label'))).toEqual([CHART.label])
    expect(CHART.label).toBe('Biểu đồ cột tiền bán được từng tháng. Số tiền từng tháng có ở phần "Bảng 12 tháng".')
  })
  it('has nothing to press, and does not ask to', async () => {
    const { store, card } = await load(BOOK)
    expect(card().findAll('button, a, [role="button"], [tabindex]')).toHaveLength(0)
    expect(card().text()).not.toMatch(/bấm/i)
    const before = card().html()
    for (const part of card().findAll('[role="img"] *')) await part.trigger('click')
    expect(card().html()).toBe(before)
    expect(store.view.value).toBe('year')
  })
  it('names the highest month and its amount, and marks that month alone', async () => {
    const { card } = await load(BOOK)
    expect(CHART.best(2)).toBe('Tháng cao nhất: tháng 2')
    expect(card().text()).toContain(CHART.best(2))
    expect(card().get('.money').text().replace(/\s+/g, ' ')).toBe('5.000.000 đ')
    expect(
      card()
        .findAll('.best')
        .map((bar) => bar.text()),
    ).toEqual(['2'])
  })
  it('is not drawn for a year with nothing in it', async () => {
    const { card } = await load([entry('2025-02-05', 1_000_000)])
    expect(card().find('[role="img"]').exists()).toBe(false)
    expect(card().text()).toContain(CHART.none(2026))
    expect(card().text()).not.toContain('Tháng cao nhất')
  })
})

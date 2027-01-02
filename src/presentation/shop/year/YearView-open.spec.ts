// @vitest-environment happy-dom
// The head of each line of the 12-month table opens that month.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'
import { MONTHS } from './year.texts'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const BOOK: Entry[] = [{ id: 'a', date: '2026-02-05', amount: 5_000_000, method: 'cash', note: '' }]
const MARCH: Entry = { id: 'b', date: '2026-03-05', amount: 5_000_000, method: 'transfer', note: '' }

const load = async (book = BOOK) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries(book, 'ok')
  store.view.value = 'year'
  const wrapper = mount((await import('./YearView.vue')).default, { attachTo: document.body })
  await flushPromises()
  const line = (month: number) => {
    const found = wrapper.findAll('#months-part li')[month - 1]
    if (!found) throw new Error(`No line for month ${month}`)
    return found
  }
  const press = async (month: number, name: string) => {
    const button = line(month)
      .findAll('button')
      .find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}" for month ${month}`)
    await button.trigger('click')
    await flushPromises()
  }
  return { store, wrapper, line, press }
}

// Today is 10 March 2026: January and February are past, March is running, April on is to come.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('the head of a line', () => {
  it.each([1, 2, 3])('opens month %i', async (month) => {
    const { store, line } = await load()
    const head = line(month).get(`button[aria-label^="${MONTHS.open} ${month}"]`)
    expect(head.element).toBe(line(month).element.firstElementChild)
    expect(head.text()).toContain(`Tháng ${month}`)
    await head.trigger('click')
    expect(store.view.value).toBe('month')
    expect(store.viewMonth.value).toBe(`2026-0${month}`)
  })
  it('is read out with what stands on it', async () => {
    const { line } = await load()
    const name = (month: number) => line(month).get('button').attributes('aria-label')
    expect(name(2)).toBe('Xem tháng 2: 5.000.000 đ')
    expect(name(1)).toBe(`Xem tháng 1: ${MONTHS.missing}`)
  })
  it('leads nowhere for a month still to come', async () => {
    const { line } = await load()
    for (let month = 4; month <= 12; month++) {
      expect(line(month).text()).toContain(MONTHS.ahead)
      expect(line(month).findAll('button, a, [role="button"], [tabindex]')).toHaveLength(0)
    }
  })
})

describe('the small line with cash and transfer', () => {
  it.each([2, 3])('opens month %i, as it is part of the head', async (month) => {
    const { store, line } = await load([...BOOK, MARCH])
    const small = line(month)
      .findAll('span')
      .filter((span) => /^Tiền mặt.*,\s*chuyển khoản/.test(span.text().replace(/\s+/g, ' ')))
      .at(-1)
    if (!small) throw new Error(`No small line for month ${month}`)
    await small.trigger('click')
    expect([store.view.value, store.viewMonth.value]).toEqual(['month', `2026-0${month}`])
  })
})

describe('the other buttons of a line', () => {
  it.each([
    [MONTHS.copy, 'copy'],
    [MONTHS.writeTotal, 'writeTotal'],
  ])('do only their own work, not that of the head: %s', async (name, event) => {
    const row = mount((await import('./MonthTableRow.vue')).default, {
      props: { month: { month: 1, cash: 0, transfer: 0, total: 0, started: true, gap: null } },
      attachTo: document.body,
    })
    const button = row.findAll('button').find((b) => b.text() === name)
    expect(button?.element.parentElement?.closest('button')).toBeNull()
    await button?.trigger('click')
    expect(Object.keys(row.emitted()).filter((key) => key !== 'click')).toEqual([event])
    expect(row.emitted(event)).toHaveLength(1)
  })
  it('no longer have "Xem tháng" among them', async () => {
    const { wrapper } = await load()
    const names = wrapper.findAll('#months-part button').map((b) => b.text())
    expect(names.length).toBeGreaterThan(3)
    expect(names.filter((name) => name.includes(MONTHS.open))).toEqual([])
  })
  it('open the table for copying with "Chép sổ tay"', async () => {
    const { store, press } = await load()
    await press(1, MONTHS.copy)
    expect([store.view.value, store.monthMode.value, store.viewMonth.value]).toEqual(['month', 'notebook', '2026-01'])
  })
  it('open the sheet of that month with "Ghi số tổng", and stay on this screen', async () => {
    const { store, wrapper, press } = await load()
    await press(1, MONTHS.writeTotal)
    expect(store.view.value).toBe('year')
    await wrapper.get('input#bulk-cash').setValue('7000000')
    await wrapper.get('dialog form').trigger('submit')
    await flushPromises()
    const added = store.entries.value.filter((entry) => entry.id !== 'a')
    expect(added).toMatchObject([{ amount: 7_000_000, method: 'cash', scope: 'month', date: '2026-01-31' }])
  })
})

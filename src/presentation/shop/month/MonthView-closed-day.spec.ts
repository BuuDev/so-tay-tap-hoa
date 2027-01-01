// @vitest-environment happy-dom
// A day marked closed that has money after all: the money wins, on the calendar and in its sheet.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'

enableAutoUnmount(afterEach)

const DAY = '2026-03-02'
const MONEY: Entry = { id: 'a', date: DAY, amount: 250_000, method: 'cash', note: '' }

const load = async (book: Entry[]) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  store.updateSettings({ daysOff: [DAY] })
  const wrapper = mount((await import('./MonthView.vue')).default, { attachTo: document.body })
  const cell = () => wrapper.get('.calendar button[aria-label^="Thứ hai, ngày 2 tháng 3"]')
  const open = async () => {
    await cell().trigger('click')
    await flushPromises()
  }
  return { store, wrapper, cell, open }
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
})
afterEach(() => vi.useRealTimers())

describe('a marked day on the calendar', () => {
  it('reads as closed while nothing is written', async () => {
    const { cell } = await load([])
    expect(cell().attributes('aria-label')).toBe('Thứ hai, ngày 2 tháng 3: nghỉ bán')
  })
  it('reads as its money once there is some', async () => {
    const { cell } = await load([MONEY])
    expect(cell().attributes('aria-label')).toBe('Thứ hai, ngày 2 tháng 3: 250.000 đ')
  })
  it('opens with its entry to edit, and does not say it is closed', async () => {
    const { store, wrapper, open } = await load([MONEY])
    await open()
    expect(wrapper.text()).not.toContain('Ngày này đã đánh dấu nghỉ bán.')
    await wrapper
      .findAll('button')
      .find((b) => b.text() === 'Sửa')
      ?.trigger('click')
    await flushPromises()
    await wrapper.get('input#day-amount').setValue('300000')
    await wrapper.get('form:has(#day-amount)').trigger('submit')
    await flushPromises()
    expect(store.entries.value).toEqual([{ ...MONEY, amount: 300_000 }])
  })
})

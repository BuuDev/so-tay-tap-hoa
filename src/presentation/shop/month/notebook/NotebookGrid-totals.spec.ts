// @vitest-environment happy-dom
// Under the table for copying a notebook in: what the month adds up to, and the notebook's own total.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../../domain/revenue'

enableAutoUnmount(afterEach)
vi.mock('../../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const daily = (day: number, amount: number): Entry => ({
  id: `d${day}`,
  date: `2026-03-${String(day).padStart(2, '0')}`,
  amount,
  method: 'cash',
  note: '',
})

const load = async (book: Entry[] = [], daysOff: string[] = []) => {
  vi.resetModules()
  const store = await import('../../../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  store.updateSettings({ daysOff })
  store.dismissToast()
  const wrapper = mount((await import('./NotebookGrid.vue')).default, {
    props: { yearMonth: '2026-03' },
    attachTo: document.body,
  })
  const box = wrapper.get<HTMLInputElement>('input#nb-total')
  const type = async (text: string) => {
    await box.trigger('focus')
    await box.setValue(text)
    await box.trigger('blur')
    await flushPromises()
  }
  const totals = () => wrapper.get('.totals').text().replace(/\s+/g, ' ')
  return { store, wrapper, box, type, totals }
}

// Today is 10 March 2026, so ten days have gone by.
beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
})
afterEach(() => vi.useRealTimers())

describe('the total the notebook gives', () => {
  it('says it is not saved when it cannot be read, and keeps the one before', async () => {
    const { store, wrapper, box, type } = await load()
    await type('5000')
    await type('năm triệu')
    expect(box.attributes('aria-invalid')).toBe('true')
    expect(wrapper.text()).toContain('Chưa lưu')
    expect(store.settings.notebookTotals).toEqual({ '2026-03': 5_000_000 })
  })
  it('no longer says so once it is put right', async () => {
    const { store, wrapper, box, type } = await load()
    await type('abc')
    await type('7000')
    expect(box.attributes('aria-invalid')).not.toBe('true')
    expect(wrapper.text()).not.toContain('Chưa lưu')
    expect(store.settings.notebookTotals).toEqual({ '2026-03': 7_000_000 })
  })
})

describe('typing the total the notebook gives', () => {
  const THOUSANDS = 'Gõ theo nghìn đồng: 40565 là 40.565.000 đồng.'
  const FULL = 'Gõ đủ số đồng: 40565000 là 40.565.000 đồng.'

  const open = async () => {
    const { store, wrapper, box } = await load()
    /** The field as it stands while the finger is still in it. */
    const typing = async (text: string) => {
      await box.trigger('focus')
      await box.setValue(text)
    }
    const words = () => wrapper.text().replace(/\s+/g, ' ')
    /** Every amount that stands by itself on the page, but 0: the book is empty, so only the box can bring one. */
    const amounts = () =>
      wrapper
        .findAll('*')
        .filter((el) => el.element.children.length === 0)
        .map((el) => el.text().replace(/\s+/g, ' '))
        .filter((text) => /^[\d.]+ đ$/.test(text) && text !== '0 đ')
    const pick = async (name: string) => {
      await wrapper
        .findAll('button')
        .find((b) => b.text() === name)
        ?.trigger('click')
    }
    return { store, typing, words, amounts, pick }
  }

  it('gives the advice for the way of typing that is chosen', async () => {
    const { words, pick } = await open()
    expect(words()).toContain(THOUSANDS)
    expect(words()).not.toContain(FULL)
    await pick('Gõ đủ số đồng')
    expect(words()).toContain(FULL)
    expect(words()).not.toContain(THOUSANDS)
    await pick('Gõ theo nghìn đồng')
    expect(words()).toContain(THOUSANDS)
  })
  it('shows the amount in full while typing in thousands, before it is saved', async () => {
    const { store, typing, amounts } = await open()
    await typing('40')
    expect(amounts()).toEqual(['40.000 đ'])
    await typing('40565')
    expect(amounts()).toEqual(['40.565.000 đ'])
    expect(store.settings.notebookTotals).toEqual({})
  })
  it('shows the amount as typed when typing in full', async () => {
    const { typing, amounts, pick } = await open()
    await pick('Gõ đủ số đồng')
    await typing('40565000')
    expect(amounts()).toEqual(['40.565.000 đ'])
  })
  it.each(['', '   ', 'abc', '40565x'])('shows no amount for "%s", even after a good one', async (text) => {
    const { typing, amounts } = await open()
    expect(amounts()).toEqual([])
    await typing('40565')
    await typing(text)
    expect(amounts()).toEqual([])
  })
})

describe('the line of totals', () => {
  const ALL = Array.from({ length: 10 }, (_, i) => i + 1)

  it('leaves out the money of days still to come', async () => {
    const bulk: Entry = { ...daily(31, 30_000_000), id: 'thang-2026-03-cash', scope: 'month' }
    const { totals } = await load([daily(1, 10_565_000), daily(11, 17_048_000), bulk])
    expect(totals()).toContain('40.565.000 đ')
    expect(totals()).not.toContain('57.613.000')
  })
  it.each<[string, Entry[], string[], string[], string[]]>([
    ['nothing is missing and no day was closed', ALL.map((d) => daily(d, 1)), [], ['ghi 10 ngày'], ['nghỉ', 'thiếu']],
    ['no day was closed', [daily(1, 1)], [], ['ghi 1 ngày', 'còn thiếu 9 ngày'], ['nghỉ']],
    [
      'nothing is missing',
      ALL.slice(1).map((d) => daily(d, 1)),
      ['2026-03-01'],
      ['ghi 9 ngày', 'nghỉ 1 ngày'],
      ['thiếu'],
    ],
  ])('leaves out what is 0 when %s', async (_name, book, daysOff, said, unsaid) => {
    const { totals } = await load(book, daysOff)
    for (const text of said) expect(totals()).toContain(text)
    for (const text of unsaid) expect(totals()).not.toContain(text)
  })
})

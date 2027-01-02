// @vitest-environment happy-dom
// Above the table for copying a notebook in: how to copy, the way of typing, and a total written for the whole month.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatVnd, type Entry } from '../../../../domain/revenue'
import { GUIDE, NOTEBOOK, TABLE, UNIT } from './notebook.texts'

enableAutoUnmount(afterEach)
vi.mock('../../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const bulk: Entry = {
  id: 'thang-2026-03-cash',
  date: '2026-03-31',
  amount: 30_000_000,
  method: 'cash',
  note: '',
  scope: 'month',
}

const load = async (book: Entry[] = []) => {
  vi.resetModules()
  const store = await import('../../../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  const wrapper = mount((await import('./NotebookGrid.vue')).default, {
    props: { yearMonth: '2026-03' },
    attachTo: document.body,
  })
  const strip = () => wrapper.get('summary').text().replace(/\s+/g, ' ')
  const pick = async (name: string) => {
    const button = wrapper.findAll('button').find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  return { store, wrapper, strip, pick }
}

beforeEach(() => localStorage.clear())

describe('the box on how to copy', () => {
  it('is named "Cách chép", with the way of typing in use under it', async () => {
    const { store, strip, pick } = await load()
    expect(UNIT.guide).toBe('Cách chép')
    expect(strip()).toBe('Cách chép Gõ theo nghìn đồng')
    await pick(UNIT.full)
    expect(store.settings.typingUnit).toBe(1)
    expect(strip()).toBe('Cách chép Gõ đủ số đồng')
    await pick(UNIT.thousands)
    expect(store.settings.typingUnit).toBe(1000)
    expect(strip()).toBe('Cách chép Gõ theo nghìn đồng')
  })
  it('offers the two ways under "Cách gõ số"', async () => {
    const { wrapper } = await load()
    const group = wrapper.get('details [role="group"]')
    expect(wrapper.get('details').text()).toContain('Cách gõ số')
    const ways = wrapper.findAll('details button[aria-pressed]')
    expect(ways.map((b) => [b.text(), b.attributes('aria-pressed')])).toEqual([
      ['Theo nghìn đồng', 'true'],
      ['Đủ số đồng', 'false'],
    ])
    expect(ways.every((b) => group.element.contains(b.element))).toBe(true)
  })
})

describe('"Thêm số"', () => {
  it.each([
    ['nb-cash-0', 'tiền mặt ngày 1'],
    ['nb-transfer-1', 'chuyển khoản ngày 2'],
  ])('is on the button and in what is read out of it: %s', async (id, where) => {
    const { wrapper } = await load()
    const box = wrapper.get<HTMLInputElement>(`input#${id}`)
    box.element.focus()
    await box.setValue('500')
    const buttons = wrapper.findAll('[role="cell"] button').filter((b) => b.text() === 'Thêm số')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.attributes('aria-label')).toBe(`Thêm số vào ${where}`)
  })
  it('is what the guide calls it', () => {
    expect(TABLE.addFigure).toBe('Thêm số')
    expect(GUIDE.touch.flat()).toContainEqual({ strong: TABLE.addFigure })
  })
})

describe('a month with one total for all of it', () => {
  const clean = (text: string) => text.replace(/\s+/g, ' ')

  it('says how much that is, and that it is added to the days', async () => {
    const { wrapper } = await load([bulk])
    const text = clean(wrapper.text())
    expect(clean(NOTEBOOK.hasBulk(30_000_000))).toBe(`Số tổng cả tháng: ${clean(formatVnd(30_000_000))}`)
    expect(NOTEBOOK.hasBulkMore).toBe('Số này được cộng thêm vào các ngày đã ghi.')
    expect(text).toContain('Số tổng cả tháng: 30.000.000 đ')
    expect(text).toContain(NOTEBOOK.hasBulkMore)
    expect(text).not.toContain('Tháng này đang có số tổng')
  })
  it('says nothing of the kind without one', async () => {
    const { wrapper } = await load()
    expect(wrapper.text()).not.toContain('Số tổng cả tháng')
    expect(wrapper.text()).not.toContain(NOTEBOOK.hasBulkMore)
  })
})

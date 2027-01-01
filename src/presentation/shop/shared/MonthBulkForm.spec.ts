// @vitest-environment happy-dom
// Removing the whole-month total from the form that writes it.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Entry, PaymentMethod } from '../../../domain/revenue'

enableAutoUnmount(afterEach)

const total = (month: string, method: PaymentMethod, amount: number): Entry => ({
  id: `thang-${month}-${method}`,
  date: `${month}-28`,
  amount,
  method,
  note: '',
  scope: 'month',
})
const DAY: Entry = { id: 'd', date: '2026-02-05', amount: 100_000, method: 'cash', note: '' }
const CASH = total('2026-02', 'cash', 5_000_000)
const TRANSFER = total('2026-02', 'transfer', 2_000_000)

const load = async (book: Entry[]) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  store.dismissToast()
  const MonthBulkForm = (await import('./MonthBulkForm.vue')).default
  const AskDialog = (await import('./AppQuestion.vue')).default
  const Screen = defineComponent({ setup: () => () => [h(MonthBulkForm, { yearMonth: '2026-02' }), h(AskDialog)] })
  const wrapper = mount(Screen, { attachTo: document.body })
  const form = wrapper.getComponent(MonthBulkForm)
  const dialog = wrapper.getComponent(AskDialog)
  const remove = () => form.findAll('button').find((b) => b.text() === 'Xoá số tổng')
  const ask = async () => {
    await remove()?.trigger('click')
    await flushPromises()
  }
  const answer = async (name: string) => {
    const button = dialog.findAll('button').find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  const asked = () => {
    const sheet = dialog.get<HTMLDialogElement>('dialog')
    return sheet.element.open ? sheet.text().replace(/\s+/g, ' ') : null
  }
  const ids = () => store.entries.value.map((e) => e.id).sort()
  return { store, remove, ask, answer, asked, ids }
}

beforeEach(() => localStorage.clear())

describe('the "Xoá số tổng" button', () => {
  it.each<[string, Entry[]]>([
    ['the book is empty', []],
    ['the month only has days', [DAY]],
    ['only other months have a total', [total('2026-01', 'cash', 1), total('2025-02', 'cash', 1)]],
  ])('is not there when %s', async (_name, book) => {
    expect((await load(book)).remove()).toBeUndefined()
  })
  it.each<[string, Entry]>([
    ['cash', CASH],
    ['transfer', TRANSFER],
  ])('is there with only a %s total, and does not send the form', async (_name, entry) => {
    const { remove } = await load([entry])
    expect(remove()?.attributes('type')).toBe('button')
  })
  it('asks first, with the whole amount and what stays', async () => {
    const { ask, asked, ids } = await load([DAY, CASH, TRANSFER])
    await ask()
    expect(asked()).toContain('Xoá số tổng cả tháng?')
    expect(asked()).toContain('Số tổng tháng 2 năm 2026 là 7.000.000 đ. Các ngày đã ghi vẫn giữ nguyên.')
    expect(ids()).toEqual([DAY.id, CASH.id, TRANSFER.id].sort())
  })
  it('removes the total after a yes, and "Lấy lại" brings it back', async () => {
    const { store, ask, answer, asked, ids } = await load([DAY, CASH, TRANSFER])
    await ask()
    await answer('Xoá số tổng')
    expect(asked()).toBeNull()
    expect(ids()).toEqual([DAY.id])
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: 'Đã xoá số tổng của tháng 2 năm 2026.' })
    store.toast.value?.undo?.()
    expect(ids()).toEqual([DAY.id, CASH.id, TRANSFER.id].sort())
  })
  it('changes nothing after "Không"', async () => {
    const { store, ask, answer, asked, ids, remove } = await load([DAY, CASH])
    await ask()
    await answer('Không')
    expect(asked()).toBeNull()
    expect(ids()).toEqual([DAY.id, CASH.id].sort())
    expect(store.toast.value).toBeNull()
    expect(remove()).toBeDefined()
  })
})

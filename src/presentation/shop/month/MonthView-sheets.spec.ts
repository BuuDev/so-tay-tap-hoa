// @vitest-environment happy-dom
// S5, S6: closing a sheet of the Month screen with an amount that is not in the book yet.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Entry } from '../../../domain/revenue'

enableAutoUnmount(afterEach)

const load = async (book: Entry[] = []) => {
  localStorage.clear()
  vi.resetModules()
  const store = await import('../../../composition/shop')
  if (book.length > 0) store.commitEntries(book, 'ok')
  const MonthView = (await import('./MonthView.vue')).default
  const AskDialog = (await import('../shared/AppQuestion.vue')).default
  const Screen = defineComponent({ setup: () => () => [h(MonthView), h(AskDialog)] })
  const wrapper = mount(Screen, { attachTo: document.body })
  const press = async (name: string | RegExp, which = 0) => {
    const found = wrapper
      .findAll('button')
      .filter((b) => (typeof name === 'string' ? b.text() === name : name.test(b.text())))[which]
    if (!found) throw new Error(`No button ${name} (${which})`)
    await found.trigger('click')
    await flushPromises()
  }
  const has = (id: string) => wrapper.find(`input#${id}`).exists()
  const value = (id: string) => wrapper.get<HTMLInputElement>(`input#${id}`).element.value
  const type = async (id: string, text: string) => {
    await wrapper.get(`input#${id}`).setValue(text)
    await flushPromises()
  }
  const esc = async () => {
    const dialog = wrapper.findAll('dialog').find((d) => (d.element as HTMLDialogElement).open)
    if (!dialog) throw new Error('No open dialog')
    await dialog.trigger('cancel')
    await flushPromises()
  }
  const asked = () => {
    const sheet = wrapper.getComponent(AskDialog).get<HTMLDialogElement>('dialog')
    return sheet.element.open ? sheet.text().replace(/\s+/g, ' ') : null
  }
  return { store, press, has, value, type, esc, asked }
}
type Screen = Awaited<ReturnType<typeof load>>

const WAYS: [string, (s: Screen) => Promise<void>][] = [
  ['the top Đóng button', (s) => s.press('Đóng', 0)],
  ['the bottom Đóng button', (s) => s.press('Đóng', 1)],
  ['Esc', (s) => s.esc()],
]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
})
afterEach(() => vi.useRealTimers())

describe.each(WAYS)('S5 closing a day with %s', (_name, close) => {
  const saved: Entry = { id: 'x1', date: '2026-03-05', amount: 250_000, method: 'cash', note: '' }
  const openDay = async (book: Entry[] = []) => {
    const s = await load(book)
    await s.press('5')
    expect(s.has('day-amount')).toBe(true)
    return s
  }

  it('closes at once with nothing typed', async () => {
    const s = await openDay()
    await close(s)
    expect(s.asked()).toBeNull()
    expect(s.has('day-amount')).toBe(false)
  })
  it('closes at once with only a note', async () => {
    const s = await openDay()
    await s.type('day-note', 'chị Tư')
    await close(s)
    expect(s.asked()).toBeNull()
    expect(s.has('day-amount')).toBe(false)
  })
  it('asks about a typed amount; "Quay lại" keeps the sheet and the amount', async () => {
    const s = await openDay()
    await s.type('day-amount', '1250000')
    await close(s)
    expect(s.asked()).toContain('Số này chưa ghi vào sổ')
    expect(s.asked()).toContain('1.250.000 đ')
    expect(s.asked()).toContain('Đóng lại thì số này mất.')
    expect(s.has('day-amount')).toBe(true)
    await s.press('Quay lại')
    expect(s.asked()).toBeNull()
    expect(s.value('day-amount')).toBe('1.250.000')
    // And it asks again the next time.
    await close(s)
    expect(s.asked()).not.toBeNull()
  })
  it('"Bỏ số này" closes, writes nothing, and the amount is gone', async () => {
    const s = await openDay()
    await s.type('day-amount', '1')
    await close(s)
    await s.press('Bỏ số này')
    expect(s.asked()).toBeNull()
    expect(s.has('day-amount')).toBe(false)
    expect(s.store.entries.value).toEqual([])
    await s.press('5')
    expect(s.value('day-amount')).toBe('')
  })
  it('does not ask once the amount is saved', async () => {
    const s = await openDay()
    await s.type('day-amount', '250000')
    await s.press('Ghi vào sổ')
    expect(s.store.entries.value).toHaveLength(1)
    await close(s)
    expect(s.asked()).toBeNull()
    expect(s.has('day-amount')).toBe(false)
  })
  it('does not ask while editing an entry whose amount is unchanged', async () => {
    const s = await openDay([saved])
    await s.press('Sửa')
    expect(s.value('day-amount')).toBe('250.000')
    await close(s)
    expect(s.asked()).toBeNull()
    expect(s.has('day-amount')).toBe(false)
  })
  it('asks while editing once the amount is changed, and "Bỏ số mới" leaves the book as it was', async () => {
    const s = await openDay([saved])
    await s.press('Sửa')
    await s.type('day-amount', '300000')
    await close(s)
    expect(s.asked()).toContain('Số mới chưa lưu')
    expect(s.asked()).toContain(
      'Vừa sửa thành 300.000 đ nhưng chưa bấm "Lưu thay đổi". Bỏ số mới thì khoản này vẫn giữ số cũ là 250.000 đ.',
    )
    expect(s.asked()).not.toContain('Số này chưa ghi vào sổ')
    await s.press('Quay lại')
    expect(s.value('day-amount')).toBe('300.000')
    await close(s)
    await s.press('Bỏ số mới')
    expect(s.has('day-amount')).toBe(false)
    expect(s.store.entries.value).toEqual([saved])
  })
})

describe('S6 closing the whole-month sheet', () => {
  const bulk: Entry = {
    id: 'thang-2026-03-cash',
    date: '2026-03-31',
    amount: 5_000_000,
    method: 'cash',
    note: '',
    scope: 'month',
  }
  const openBulk = async (book: Entry[] = []) => {
    const s = await load(book)
    await s.press(/số tổng cả tháng/i)
    expect(s.has('bulk-cash')).toBe(true)
    return s
  }

  it.each([
    ['nothing was there and nothing is typed', [], null],
    ['the amount is as it was', [bulk], null],
    ['the amount was typed again unchanged', [bulk], '5000000'],
    ['the amount is cleared to 0', [bulk], '0'],
  ])('closes at once when %s', async (_name, book, text) => {
    const s = await openBulk(book)
    if (text !== null) await s.type('bulk-cash', text)
    await s.press('Đóng')
    expect(s.asked()).toBeNull()
    expect(s.has('bulk-cash')).toBe(false)
    expect(s.store.entries.value).toEqual(book)
  })
  it.each([
    ['a first cash amount', [], 'bulk-cash'],
    ['a first transfer amount', [], 'bulk-transfer'],
    ['a changed amount', [bulk], 'bulk-cash'],
  ])('asks about %s, and keeps or drops it as answered', async (_name, book, box) => {
    const s = await openBulk(book)
    await s.type(box, '7000000')
    await s.press('Đóng')
    expect(s.asked()).toContain('7.000.000 đ')
    await s.press('Quay lại')
    expect(s.value(box)).toBe('7.000.000')
    await s.esc()
    await s.press('Bỏ số này')
    expect(s.has('bulk-cash')).toBe(false)
    expect(s.store.entries.value).toEqual(book)
  })
})

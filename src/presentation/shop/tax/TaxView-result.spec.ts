// @vitest-environment happy-dom
// What the tax screen says about a year under the threshold, before and after that year is over.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

enableAutoUnmount(afterEach)
vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const SO_FAR = 'Tới nay chưa vượt mức phải nộp thuế.'
const FINAL = 'Năm này không phải nộp thuế, chỉ cần báo doanh thu (mỗi năm một lần).'

const textOf = async (amount: number, now: Date) => {
  vi.setSystemTime(now)
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries([{ id: 'a', date: '2026-03-05', amount, method: 'cash', note: '' }], 'ok')
  const wrapper = mount((await import('./TaxView.vue')).default, { attachTo: document.body })
  store.viewYear.value = 2026
  await wrapper.vm.$nextTick()
  expect(wrapper.text()).toContain('Kê khai thuế năm 2026')
  return wrapper.text().replace(/\s+/g, ' ')
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
})
afterEach(() => vi.useRealTimers())

describe('a year that has not gone over', () => {
  it.each([new Date(2026, 5, 15, 12), new Date(2026, 11, 31, 23, 59)])('is only "so far" on %s', async (now) => {
    const text = await textOf(1_000_000_000, now)
    expect(text).toContain(SO_FAR)
    expect(text).not.toContain('Không phải nộp thuế')
  })
  it.each([new Date(2027, 0, 1, 0, 1), new Date(2027, 5, 1, 12)])('is final on %s', async (now) => {
    const text = await textOf(1_000_000_000, now)
    expect(text).toContain(FINAL)
    expect(text).not.toContain(SO_FAR)
  })
})

describe('a year that has gone over', () => {
  it.each([new Date(2026, 5, 15, 12), new Date(2027, 0, 1, 12)])('has neither line on %s', async (now) => {
    const text = await textOf(1_000_000_001, now)
    expect(text).not.toContain(SO_FAR)
    expect(text).not.toContain(FINAL)
  })
})

// @vitest-environment happy-dom
// The bar at the top: on Month, Year and Tax it holds the way to the one before and after.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ViewName } from '../../composition/shop'

enableAutoUnmount(afterEach)
vi.mock('../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const load = async (view: ViewName) => {
  vi.resetModules()
  const store = await import('../../composition/shop')
  store.view.value = view
  const wrapper = mount((await import('./App.vue')).default, { attachTo: document.body })
  await flushPromises()
  return { store, bar: wrapper.get('header.topbar') }
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('the bar at the top', () => {
  it('has no such buttons on the Today screen', async () => {
    const { bar } = await load('today')
    expect(bar.findAll('button')).toHaveLength(0)
    expect(bar.get('h1').text()).toBe('Ghi tiền bán hàng')
  })
  it('goes from month to month, and not past the running one', async () => {
    const { store, bar } = await load('month')
    expect(bar.text()).toContain('Tháng 3/2026')
    expect(bar.get('button[aria-label="Tháng sau"]').attributes('disabled')).toBeDefined()
    await bar.get('button[aria-label="Tháng trước"]').trigger('click')
    expect(store.viewMonth.value).toBe('2026-02')
    expect(bar.text()).toContain('Tháng 2/2026')
    await bar.get('button[aria-label="Tháng sau"]').trigger('click')
    expect(store.viewMonth.value).toBe('2026-03')
  })
  it('goes from year to year, and not past the running one', async () => {
    const { store, bar } = await load('year')
    expect(bar.get('button[aria-label="Năm sau"]').attributes('disabled')).toBeDefined()
    await bar.get('button[aria-label="Năm trước"]').trigger('click')
    expect(store.viewYear.value).toBe(2025)
    expect(bar.text()).toContain('Năm 2025')
  })
  it('goes from year to year on the tax screen too, and not past the running one', async () => {
    const { store, bar } = await load('tax')
    expect(bar.findAll('button').map((b) => b.attributes('aria-label'))).toEqual(['Năm trước', 'Năm sau'])
    store.viewYear.value = 2026
    await flushPromises()
    expect(bar.text()).toContain('2026')
    expect(bar.get('button[aria-label="Năm sau"]').attributes('disabled')).toBeDefined()
    await bar.get('button[aria-label="Năm trước"]').trigger('click')
    expect(store.viewYear.value).toBe(2025)
    expect(bar.text()).toContain('2025')
    await bar.get('button[aria-label="Năm sau"]').trigger('click')
    expect(store.viewYear.value).toBe(2026)
  })
})

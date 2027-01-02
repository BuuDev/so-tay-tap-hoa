// @vitest-environment happy-dom
// The card about the amount from which tax is due, on both screens that have it.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { THRESHOLD } from './threshold.texts'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const SCREENS = {
  year: async () => (await import('../year/YearView.vue')).default,
  tax: async () => (await import('../tax/TaxView.vue')).default,
}

const load = async (name: keyof typeof SCREENS, threshold?: number) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries([{ id: 'a', date: '2026-03-05', amount: 1_000_000, method: 'cash', note: '' }], 'ok')
  if (threshold !== undefined) store.updateSettings({ threshold })
  const wrapper = mount(await SCREENS[name](), { attachTo: document.body })
  await flushPromises()
  const card = () => {
    const [found, ...more] = wrapper.findAll('.base-card').filter((c) => c.find('[role="progressbar"]').exists())
    if (!found || more.length > 0) throw new Error('Not one card with a progress bar')
    return found
  }
  return { store, card }
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
})
afterEach(() => vi.useRealTimers())

describe.each(Object.keys(SCREENS) as (keyof typeof SCREENS)[])('the card on %s', (name) => {
  it.each([
    [undefined, 'Trên 1 tỷ đồng một năm'],
    [500_000_000, 'Trên 500 triệu đồng một năm'],
    [1_200_000_000, 'Trên 1,2 tỷ đồng một năm'],
  ])('has the amount of the settings right under its title: %s', async (threshold, line) => {
    const { store, card } = await load(name, threshold)
    expect(card().get('.title').text()).toBe('Mức phải nộp thuế')
    expect(THRESHOLD.amount(store.settings.threshold)).toBe(line)
    const lines = card()
      .findAll('p, [role="progressbar"]')
      .map((el) => (el.attributes('role') ? 'bar' : el.text()))
    expect(lines.slice(0, 2)).toEqual([line, 'bar'])
  })
  it('follows a change of the settings', async () => {
    const { store, card } = await load(name)
    store.updateSettings({ threshold: 2_000_000_000 })
    await flushPromises()
    expect(card().text()).toContain('Trên 2 tỷ đồng một năm')
    expect(card().text()).not.toContain('Trên 1 tỷ')
  })
})

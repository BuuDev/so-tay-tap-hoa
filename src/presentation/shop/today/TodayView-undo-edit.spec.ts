// @vitest-environment happy-dom
// A change to an entry on the Today screen can be taken back from the message, like a removal.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Entry } from '../../../domain/revenue'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const existing: Entry = { id: 'x1', date: '2026-03-10', amount: 250_000, method: 'cash', note: 'gạo' }

const open = async (entries: Entry[]) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  const TodayView = (await import('./TodayView.vue')).default
  const AppToast = (await import('../shared/AppToast.vue')).default
  store.receiveEntries(entries)
  const screen = defineComponent({ render: () => h('div', [h(TodayView), h(AppToast)]) })
  const wrapper = mount(screen, { attachTo: document.body })
  const find = (name: string) => wrapper.findAll('button').find((b) => b.text() === name)
  const press = async (name: string) => {
    const button = find(name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  const write = async (amount: string) => {
    await wrapper.get('input#today-amount').setValue(amount)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
  }
  return { store, wrapper, find, press, write }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  localStorage.clear()
  Element.prototype.scrollIntoView ??= () => {}
})
afterEach(() => vi.useRealTimers())

describe('the message after writing on the Today screen', () => {
  it('offers "Lấy lại" after a change, which puts the old entry back', async () => {
    const { store, wrapper, press, write } = await open([existing])
    await press('Sửa')
    await write('300000')
    expect(store.entries.value).toEqual([{ ...existing, amount: 300_000 }])
    expect(wrapper.text()).toContain('Đã lưu thay đổi')
    await press('Lấy lại')
    expect(store.entries.value).toEqual([existing])
  })
  it('offers no "Lấy lại" after a new entry', async () => {
    const { store, wrapper, find, write } = await open([])
    await write('300000')
    expect(store.entries.value).toHaveLength(1)
    expect(wrapper.text()).toContain('Đã ghi')
    expect(find('Lấy lại')).toBeUndefined()
  })
  it('offers no "Lấy lại" after "Lưu thay đổi" with nothing changed', async () => {
    const { store, wrapper, find, press } = await open([existing])
    await press('Sửa')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(store.toast.value?.kind).toBe('ok')
    expect(store.entries.value).toEqual([existing])
    expect(find('Lấy lại')).toBeUndefined()
  })
  it('brings the mark of a closed day back together with the entry', async () => {
    const { store, press, write } = await open([existing])
    store.updateSettings({ daysOff: [existing.date] })
    await press('Sửa')
    await write('300000')
    expect(store.settings.daysOff).toEqual([])
    await press('Lấy lại')
    expect(store.entries.value).toEqual([existing])
    expect(store.settings.daysOff).toEqual([existing.date])
  })
})

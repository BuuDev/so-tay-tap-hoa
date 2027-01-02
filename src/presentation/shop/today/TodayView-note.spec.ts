// @vitest-environment happy-dom
// The note of an entry stays out of the way until there is one to read.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'

enableAutoUnmount(afterEach)
vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const entry = (id: string, amount: number, note: string): Entry => ({
  id,
  date: '2026-03-10',
  amount,
  method: 'cash',
  note,
})

const load = async () => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries([entry('plain', 111_000, ''), entry('noted', 222_000, 'chị Tư lấy gạo')], 'ok')
  const wrapper = mount((await import('./TodayView.vue')).default, { attachTo: document.body })
  const note = () => wrapper.get<HTMLTextAreaElement>('textarea#today-note')
  const isOpen = () => (note().element.closest('details') as HTMLDetailsElement).open
  const press = async (name: string, within?: string) => {
    const row = within ? wrapper.findAll('li').find((li) => li.text().includes(within)) : wrapper
    const button = row?.findAll('button').find((b) => b.text() === name || b.attributes('aria-label') === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  return { store, wrapper, note, isOpen, press }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('the note on the Today screen', () => {
  it('is folded for a new entry', async () => {
    expect((await load()).isOpen()).toBe(false)
  })
  it('opens by itself for an entry that has one', async () => {
    const { press, isOpen, note } = await load()
    await press('Sửa', '222.000')
    expect(isOpen()).toBe(true)
    expect(note().element.value).toBe('chị Tư lấy gạo')
  })
  it('stays folded for an entry that has none', async () => {
    const { press, isOpen } = await load()
    await press('Sửa', '111.000')
    expect(isOpen()).toBe(false)
  })
  it('is folded again once the change is given up', async () => {
    const { press, isOpen } = await load()
    await press('Sửa', '222.000')
    await press('Thôi')
    expect(isOpen()).toBe(false)
  })
})

describe('an entry removed on another device while it is open in the form', () => {
  it('is not said to be saved unless it is in the book', async () => {
    const { store, wrapper, press } = await load()
    store.dismissToast()
    await press('Sửa', '111.000')
    store.receiveEntries([])
    await wrapper.get('input#today-amount').setValue('999000')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    const written = store.entries.value.some((e) => e.amount === 999_000)
    expect({ written, saysSaved: store.toast.value?.kind === 'ok' }).toEqual({ written, saysSaved: written })
  })
})

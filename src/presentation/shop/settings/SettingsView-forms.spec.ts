// @vitest-environment happy-dom
// What the boxes of Settings show, and what is kept from them.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RULES_TEXTS } from './settings.texts'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const load = async (pitRate?: number) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  if (pitRate !== undefined) store.updateSettings({ pitRate })
  const wrapper = mount((await import('./SettingsView.vue')).default, { attachTo: document.body })
  const box = (id: string) => wrapper.get<HTMLInputElement>(`#${id}`)
  const save = async (id: string) => {
    await wrapper
      .findAll('form')
      .find((form) => form.find(`#${id}`).exists())
      ?.trigger('submit')
    await flushPromises()
  }
  return { store, box, save }
}

beforeEach(() => localStorage.clear())

describe('the tax rates', () => {
  it('are shown with a comma and kept as the same number', async () => {
    const { store, box, save } = await load()
    expect(box('pit-rate').element.value).toBe('0,5')
    expect(box('vat-rate').element.value).toBe('1')
    await save('pit-rate')
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: RULES_TEXTS.saved })
    expect([store.settings.pitRate, store.settings.vatRate]).toEqual([0.5, 1])
  })
  it.each([
    ['0,75', 0.75],
    ['0.75', 0.75],
    ['0', 0],
    ['100', 100],
  ])('take "%s"', async (typed, kept) => {
    const { store, box, save } = await load()
    await box('pit-rate').setValue(typed)
    await save('pit-rate')
    expect(store.settings.pitRate).toBe(kept)
  })
  it.each(['', 'abc', '100,1', '-1'])('refuse "%s" and keep the old one', async (typed) => {
    const { store, box, save } = await load()
    await box('pit-rate').setValue(typed)
    await save('pit-rate')
    expect(store.toast.value).toMatchObject({ kind: 'error', text: RULES_TEXTS.invalid })
    expect(store.settings.pitRate).toBe(0.5)
  })
  it('show again what was saved before', async () => {
    expect((await load(0.75)).box('pit-rate').element.value).toBe('0,75')
  })
})

describe('the name and the address of the shop', () => {
  it.each([
    ['shop-name', 'shopName'],
    ['address', 'address'],
  ] as const)('are kept as one line, whatever is pasted in: %s', async (id, key) => {
    const { store, box, save } = await load()
    await box(id).setValue('Cô Ba\r\n12 Lê Lợi\nQuận 1')
    await save(id)
    expect(store.settings[key]).toBe('Cô Ba 12 Lê Lợi Quận 1')
  })
})

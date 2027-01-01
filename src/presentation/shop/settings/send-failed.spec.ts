// @vitest-environment happy-dom
// R5: the Settings screen says so when the book could not be sent.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DeliverResult } from '../../../application/ports'

enableAutoUnmount(afterEach)

const deliverFile = vi.hoisted(() => vi.fn())
vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))
vi.mock('../../../infrastructure/browser/files', async (original) => ({
  ...(await original<typeof import('../../../infrastructure/browser/files')>()),
  deliverFile,
}))

const BOOK_FAILED = {
  kind: 'error',
  text: 'Chưa sao lưu được. Sổ vẫn còn trên máy này. Hãy bấm "Sao lưu ra tệp" lần nữa.',
}
const load = async (result: DeliverResult, lastBackup = '') => {
  localStorage.clear()
  vi.resetModules()
  deliverFile.mockReset().mockResolvedValue(result)
  const store = await import('../../../composition/shop')
  store.commitEntries([{ id: 'a', date: store.today.value, amount: 100_000, method: 'cash', note: '' }], 'ok')
  store.updateSettings({ lastBackup })
  store.dismissToast()
  const view = await import('./SettingsView.vue')
  const wrapper = mount(view.default, { attachTo: document.body })
  const press = async (name: RegExp) => {
    const button = wrapper.findAll('button').find((b) => name.test(b.text()))
    if (!button) throw new Error(`No button ${name}`)
    await button.trigger('click')
    await flushPromises()
    expect(deliverFile).toHaveBeenCalledTimes(1)
  }
  return { store, press }
}

beforeEach(() => vi.clearAllMocks())

describe('R5 Settings', () => {
  it.each(['', '2026-01-05'])('says the book was not sent and keeps lastBackup %j', async (lastBackup) => {
    const { store, press } = await load('failed', lastBackup)
    await press(/Sao lưu ra tệp/)
    expect(store.toast.value).toMatchObject(BOOK_FAILED)
    expect(store.settings.lastBackup).toBe(lastBackup)
  })
  it('remembers the day when the book was sent', async () => {
    const { store, press } = await load('shared', '2026-01-05')
    await press(/Sao lưu ra tệp/)
    expect(store.toast.value?.kind).not.toBe('error')
    expect(store.settings.lastBackup).toBe(store.today.value)
  })
})

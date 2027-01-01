// @vitest-environment happy-dom
// R5: the Settings and Tax screens say so when the book could not be sent.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DeliverResult } from '../../application/ports'

enableAutoUnmount(afterEach)

const deliverFile = vi.hoisted(() => vi.fn())
vi.mock('../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))
vi.mock('../../composition/device', async (original) => ({
  ...(await original<typeof import('../../composition/device')>()),
  deliverFile,
}))

const BOOK_FAILED = {
  kind: 'error',
  text: 'Chưa gửi được. Sổ vẫn còn trong máy. Hãy bấm Gửi sổ cho con lần nữa.',
}
const EXCEL_FAILED = {
  kind: 'error',
  text: 'Chưa gửi được tệp Excel. Sổ vẫn còn trong máy. Hãy bấm Xuất tệp Excel lần nữa.',
}

const load = async (screen: 'settings' | 'tax', result: DeliverResult, lastBackup = '') => {
  localStorage.clear()
  vi.resetModules()
  deliverFile.mockReset().mockResolvedValue(result)
  const store = await import('../../composition/store')
  store.commitEntries([{ id: 'a', date: store.today.value, amount: 100_000, method: 'cash', note: '' }], 'ok')
  store.updateSettings({ lastBackup })
  store.dismissToast()
  const view = screen === 'settings' ? await import('./SettingsView.vue') : await import('./TaxView.vue')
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
    const { store, press } = await load('settings', 'failed', lastBackup)
    await press(/Gửi sổ/)
    expect(store.toast.value).toMatchObject(BOOK_FAILED)
    expect(store.settings.lastBackup).toBe(lastBackup)
  })
  it('remembers the day when the book was sent', async () => {
    const { store, press } = await load('settings', 'shared', '2026-01-05')
    await press(/Gửi sổ/)
    expect(store.toast.value?.kind).not.toBe('error')
    expect(store.settings.lastBackup).toBe(store.today.value)
  })
})

describe('R5 Tax', () => {
  it('says the book was not sent', async () => {
    const { store, press } = await load('tax', 'failed')
    await press(/Xuất tệp Excel/)
    expect(store.toast.value).toMatchObject(EXCEL_FAILED)
  })
  it.each(['shared', 'cancelled'] as const)('shows no error when the file is %s', async (result) => {
    const { store, press } = await load('tax', result)
    await press(/Xuất tệp Excel/)
    expect(store.toast.value?.kind).not.toBe('error')
  })
})

// @vitest-environment happy-dom
// R5: the Tax screen says so when the book could not be sent.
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

const EXCEL_FAILED = {
  kind: 'error',
  text: 'Chưa xuất được tệp Excel. Sổ vẫn còn trên máy này. Hãy bấm "Xuất tệp Excel" lần nữa.',
}

const load = async (result: DeliverResult) => {
  localStorage.clear()
  vi.resetModules()
  deliverFile.mockReset().mockResolvedValue(result)
  const store = await import('../../../composition/shop')
  store.commitEntries([{ id: 'a', date: store.today.value, amount: 100_000, method: 'cash', note: '' }], 'ok')
  store.updateSettings({ lastBackup: '' })
  store.dismissToast()
  const view = await import('./TaxView.vue')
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

describe('R5 Tax', () => {
  it('says the book was not sent', async () => {
    const { store, press } = await load('failed')
    await press(/Xuất tệp Excel/)
    expect(store.toast.value).toMatchObject(EXCEL_FAILED)
  })
  it.each(['shared', 'cancelled'] as const)('shows no error when the file is %s', async (result) => {
    const { store, press } = await load(result)
    await press(/Xuất tệp Excel/)
    expect(store.toast.value?.kind).not.toBe('error')
  })
})

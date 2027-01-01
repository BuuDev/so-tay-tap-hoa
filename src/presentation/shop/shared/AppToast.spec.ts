// @vitest-environment happy-dom
// The button on a message that takes back what was just done.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dismissToast, notify } from '../../../composition/shop'
import ToastBar from './AppToast.vue'

enableAutoUnmount(afterEach)
afterEach(() => dismissToast())

const show = async (...message: Parameters<typeof notify>) => {
  const wrapper = mount(ToastBar, { attachTo: document.body })
  notify(...message)
  await flushPromises()
  return wrapper.findAll('button').filter((b) => /^(Lấy lại|Bỏ phần vừa khôi phục)$/.test(b.text()))
}

describe('the button that takes back', () => {
  it.each([
    ['one change', undefined, 'Lấy lại'],
    ['a whole restored backup', 'restore', 'Bỏ phần vừa khôi phục'],
  ] as const)('after %s', async (_name, kind, label) => {
    const undo = vi.fn()
    const buttons = await show('ok', 'xong', undo, kind)
    expect(buttons.map((b) => b.text())).toEqual([label])
    await buttons[0]?.trigger('click')
    expect(undo).toHaveBeenCalledTimes(1)
  })
  it('is there again when taking back could not be saved', async () => {
    const again = vi.fn()
    const first = vi.fn(() => notify('error', { code: 'save-failed' }, again))
    const buttons = await show('ok', 'xong', first)
    await buttons[0]?.trigger('click')
    await flushPromises()
    const retry = [...document.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Lấy lại')
    expect(retry).toHaveLength(1)
    retry[0]?.click()
    expect(first).toHaveBeenCalledTimes(1)
    expect(again).toHaveBeenCalledTimes(1)
  })
  it('is not there when nothing can be taken back', async () => {
    expect(await show('ok', 'xong')).toEqual([])
  })
})

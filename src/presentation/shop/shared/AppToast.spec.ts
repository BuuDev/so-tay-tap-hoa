// @vitest-environment happy-dom
// The button on a message that takes back what was just done.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dismissToast, notify, toast } from '../../../composition/shop'
import ToastBar from './AppToast.vue'
import { CLOSE_LABEL } from './messages.texts'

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

describe('the button that puts a message away', () => {
  const open = async (...message: Parameters<typeof notify>) => {
    await show(...message)
    const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.toast button')]
    const names = () => buttons().map((b) => b.textContent?.trim())
    const close = async () => {
      buttons()
        .find((b) => b.textContent?.trim() === CLOSE_LABEL)
        ?.click()
      await flushPromises()
    }
    return { names, close }
  }

  it('is there for trouble, and does just that', async () => {
    const { names, close } = await open('error', { code: 'save-failed' })
    expect(names()).toEqual([CLOSE_LABEL])
    await close()
    expect(toast.value).toBeNull()
    expect(document.querySelector('.toast:not(.toast-leave-active)')).toBeNull()
  })
  it('takes nothing back', async () => {
    const undo = vi.fn()
    const { names, close } = await open('error', { code: 'save-failed' }, undo)
    expect(names()).toEqual(['Lấy lại', CLOSE_LABEL])
    await close()
    expect(undo).not.toHaveBeenCalled()
    expect(toast.value).toBeNull()
  })
  it('is not there for any other message', async () => {
    expect((await open('ok', 'xong')).names()).toEqual([])
  })
  it('is not there beside "Lấy lại" when nothing went wrong', async () => {
    expect((await open('ok', 'xong', vi.fn())).names()).toEqual(['Lấy lại'])
  })
})

// @vitest-environment happy-dom
// The buttons of a message: which are there, and what they say was pressed.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import ToastBar from './ToastBar.vue'

enableAutoUnmount(afterEach)

const TEXT = 'Chưa lưu được 1.250.000 đ.'
const show = (labels: { undoLabel?: string; closeLabel?: string }) => {
  const wrapper = mount(ToastBar, { props: { message: { kind: 'error', text: TEXT }, ...labels } })
  const press = (name: string) =>
    wrapper
      .findAll('button')
      .find((b) => b.text() === name)
      ?.trigger('click')
  return { wrapper, press }
}

describe('ToastBar', () => {
  it.each([
    [{}, []],
    [{ closeLabel: 'Đóng' }, ['Đóng']],
    [{ undoLabel: 'Lấy lại' }, ['Lấy lại']],
    [{ undoLabel: 'Lấy lại', closeLabel: 'Đóng' }, ['Lấy lại', 'Đóng']],
  ])('has only the buttons it was given a name for: %j', (labels, names) => {
    const { wrapper } = show(labels)
    expect(wrapper.findAll('button').map((b) => b.text())).toEqual(names)
    expect(wrapper.get('.text').text()).toBe(TEXT)
  })
  it('tells the two buttons apart', async () => {
    const { wrapper, press } = show({ undoLabel: 'Lấy lại', closeLabel: 'Đóng' })
    await press('Đóng')
    expect(wrapper.emitted()).toMatchObject({ close: [[]] })
    expect(wrapper.emitted('undo')).toBeUndefined()
    await press('Lấy lại')
    expect(wrapper.emitted('undo')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})

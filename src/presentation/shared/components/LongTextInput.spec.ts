// @vitest-environment happy-dom
// A tall box that still holds one line.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import LongTextInput from './LongTextInput.vue'

enableAutoUnmount(afterEach)

const load = (start = '') => {
  const value = ref(start)
  const submitted = vi.fn((event: Event) => event.preventDefault())
  const Screen = defineComponent({
    setup: () => () =>
      h('form', { onSubmit: submitted }, [
        h(LongTextInput, {
          modelValue: value.value,
          'onUpdate:modelValue': (next: string) => (value.value = next),
          id: 'note',
          maxlength: '200',
          'aria-label': 'Ghi chú',
        }),
      ]),
  })
  const wrapper = mount(Screen, { attachTo: document.body })
  const box = wrapper.get<HTMLTextAreaElement>('textarea')
  const enter = (isComposing = false) => {
    const event = new KeyboardEvent('keydown', { key: 'Enter', isComposing, bubbles: true, cancelable: true })
    box.element.dispatchEvent(event)
    return event
  }
  return { wrapper, value, submitted, box, enter }
}

describe('LongTextInput', () => {
  it('shows the value, sends back what is typed, and follows a change from outside', async () => {
    const { box, value, wrapper } = load('Cô Ba')
    expect(box.element.value).toBe('Cô Ba')
    await box.setValue('Cô Tư')
    expect(value.value).toBe('Cô Tư')
    value.value = ''
    await wrapper.vm.$nextTick()
    expect(box.element.value).toBe('')
  })
  it.each([
    ['12 Lê Lợi\nQuận 1', '12 Lê Lợi Quận 1'],
    ['12 Lê Lợi\r\nQuận 1', '12 Lê Lợi Quận 1'],
    ['12 Lê Lợi\rQuận 1', '12 Lê Lợi Quận 1'],
    ['a\nb\nc', 'a b c'],
  ])('turns the line breaks pasted in %j into spaces', async (pasted, kept) => {
    const { box, value } = load()
    await box.setValue(pasted)
    expect(value.value).toBe(kept)
    expect(box.element.value).toBe(kept)
  })
  it('sends the form on Enter, and adds no line', () => {
    const { enter, submitted, value } = load('gạo')
    expect(enter().defaultPrevented).toBe(true)
    expect(submitted).toHaveBeenCalledTimes(1)
    expect(value.value).toBe('gạo')
  })
  it('leaves Enter to the keyboard while a word is being put together', () => {
    const { enter, submitted } = load('ga')
    expect(enter(true).defaultPrevented).toBe(false)
    expect(submitted).not.toHaveBeenCalled()
  })
  it('passes other attributes on to the box, not to what is around it', () => {
    const { box, wrapper } = load()
    expect(box.attributes()).toMatchObject({ id: 'note', maxlength: '200', 'aria-label': 'Ghi chú' })
    expect(wrapper.findAll('#note')).toHaveLength(1)
  })
  it('gives the focus to the box', () => {
    const { wrapper, box } = load()
    expect(document.activeElement).not.toBe(box.element)
    wrapper.getComponent(LongTextInput).vm.focus()
    expect(document.activeElement).toBe(box.element)
  })
})

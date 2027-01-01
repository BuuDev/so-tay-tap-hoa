// @vitest-environment happy-dom
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import BaseCheckbox from './BaseCheckbox.vue'

enableAutoUnmount(afterEach)

const make = (start: boolean) => {
  const value = ref(start)
  const Screen = defineComponent({
    setup: () => () =>
      h(BaseCheckbox, {
        label: 'Chỉ hiện tài khoản đang khoá',
        modelValue: value.value,
        'onUpdate:modelValue': (next: boolean) => (value.value = next),
      }),
  })
  const wrapper = mount(Screen, { attachTo: document.body })
  return { value, wrapper, box: wrapper.get<HTMLInputElement>('input[type="checkbox"]') }
}

describe('BaseCheckbox', () => {
  it.each([true, false])('shows %s, sends back what is ticked, and follows a change from outside', async (start) => {
    const { value, wrapper, box } = make(start)
    expect(box.element.checked).toBe(start)
    await box.setValue(!start)
    expect(value.value).toBe(!start)
    value.value = start
    await wrapper.vm.$nextTick()
    expect(box.element.checked).toBe(start)
  })
  it('is named by its words, and pressing them ticks and unticks it', async () => {
    const { value, wrapper, box } = make(false)
    const label = wrapper.get<HTMLLabelElement>('label')
    expect(label.text()).toBe('Chỉ hiện tài khoản đang khoá')
    expect([...(box.element.labels ?? [])]).toEqual([label.element])
    label.element.click()
    expect(value.value).toBe(true)
    await wrapper.vm.$nextTick()
    label.element.click()
    expect(value.value).toBe(false)
  })
  it('passes other attributes on to the box, not to the words around it', () => {
    const wrapper = mount(BaseCheckbox, {
      props: { label: 'x', modelValue: false },
      attrs: { id: 'only', disabled: true },
    })
    expect(wrapper.get('input').attributes()).toMatchObject({ id: 'only', disabled: '' })
    expect(wrapper.get('label').attributes('id')).toBeUndefined()
  })
})

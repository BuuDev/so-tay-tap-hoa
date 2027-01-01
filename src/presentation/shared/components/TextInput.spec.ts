// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import TextInput from './TextInput.vue'

describe('TextInput', () => {
  it('shows the value, sends back what is typed, and follows a change from outside', async () => {
    const value = ref('Cô Ba')
    const Screen = defineComponent({
      setup: () => () =>
        h(TextInput, { modelValue: value.value, 'onUpdate:modelValue': (next: string) => (value.value = next) }),
    })
    const input = mount(Screen).get('input')
    expect(input.element.value).toBe('Cô Ba')
    await input.setValue('Cô Tư')
    expect(value.value).toBe('Cô Tư')
    value.value = ''
    await input.trigger('focus')
    expect(input.element.value).toBe('')
  })
  it('passes other attributes on to the box', () => {
    const attrs = { id: 'phone', maxlength: '20', inputmode: 'numeric', 'aria-invalid': 'true' }
    const wrapper = mount(TextInput, { props: { modelValue: '', type: 'tel' }, attrs })
    expect(wrapper.element.tagName).toBe('INPUT')
    expect(wrapper.attributes()).toMatchObject({ ...attrs, type: 'tel' })
  })
  it('can be given the focus from outside', () => {
    const wrapper = mount(TextInput, { props: { modelValue: '' }, attachTo: document.body })
    expect(document.activeElement).not.toBe(wrapper.element)
    wrapper.vm.focus()
    expect(document.activeElement).toBe(wrapper.element)
    wrapper.unmount()
  })
  it('is for plain text when no type is given', () => {
    expect(mount(TextInput, { props: { modelValue: '' } }).attributes('type')).toBe('text')
  })
})

// @vitest-environment happy-dom
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import BaseField from './BaseField.vue'
import SelectInput from './SelectInput.vue'

enableAutoUnmount(afterEach)

const OPTIONS = [
  { value: '', label: 'Chưa sắp xếp' },
  { value: 'phone', label: 'Số điện thoại' },
  { value: 'createdAt', label: 'Ngày tạo' },
]

describe('SelectInput', () => {
  it('offers the options in the order given', () => {
    const wrapper = mount(SelectInput, { props: { modelValue: '', options: OPTIONS } })
    expect(wrapper.findAll('option').map((o) => ({ value: o.element.value, label: o.text() }))).toEqual(OPTIONS)
  })
  it('shows the value, sends back what is picked, and follows a change from outside', async () => {
    const value = ref<string | number>('phone')
    const Screen = defineComponent({
      setup: () => () =>
        h(SelectInput, {
          options: OPTIONS,
          modelValue: value.value,
          'onUpdate:modelValue': (next: string | number) => (value.value = next),
        }),
    })
    const wrapper = mount(Screen)
    const select = wrapper.get('select')
    expect(select.element.value).toBe('phone')
    await select.setValue('createdAt')
    expect(value.value).toBe('createdAt')
    value.value = ''
    await wrapper.vm.$nextTick()
    expect(select.element.value).toBe('')
  })
  it('gives a number back as a number', async () => {
    const options = [2025, 2026].map((year) => ({ value: year, label: `Năm ${year}` }))
    const wrapper = mount(SelectInput, { props: { modelValue: 2026, options } })
    await wrapper.get('select').setValue('2025')
    expect(wrapper.emitted('update:modelValue')).toEqual([[2025]])
  })
  it('is named by the label of the field it stands in', () => {
    const Screen = defineComponent({
      setup: () => () =>
        h(
          BaseField,
          { label: 'Sắp xếp theo', error: 'Chưa chọn' },
          {
            default: ({ control }: { control: Record<string, unknown> }) =>
              h(SelectInput, { ...control, modelValue: '', options: OPTIONS }),
          },
        ),
    })
    const wrapper = mount(Screen, { attachTo: document.body })
    const select = wrapper.get('select')
    expect([...select.element.labels].map((l) => l.textContent?.trim())).toEqual(['Sắp xếp theo'])
    expect(select.attributes('aria-invalid')).toBe('true')
  })
})

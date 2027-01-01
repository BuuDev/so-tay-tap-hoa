// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SegmentedControl from './SegmentedControl.vue'

const METHODS = [
  { value: 'cash', label: 'Tiền mặt' },
  { value: 'transfer', label: 'Chuyển khoản' },
]
const UNITS = [
  { value: 1, label: 'Đồng' },
  { value: 1000, label: 'Nghìn đồng' },
]
const pressed = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('button').map((b) => [b.text(), b.attributes('aria-pressed')])

describe('SegmentedControl', () => {
  it('marks only the chosen one, and never sends a form', () => {
    const wrapper = mount(SegmentedControl, { props: { modelValue: 'transfer', options: METHODS } })
    expect(pressed(wrapper)).toEqual([
      ['Tiền mặt', 'false'],
      ['Chuyển khoản', 'true'],
    ])
    expect(wrapper.findAll('button').every((b) => b.attributes('type') === 'button')).toBe(true)
  })
  it('only tells about a press; the choice moves when the value does', async () => {
    const wrapper = mount(SegmentedControl, { props: { modelValue: 'cash', options: METHODS } })
    await wrapper.findAll('button')[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['transfer']])
    expect(pressed(wrapper)[0]).toEqual(['Tiền mặt', 'true'])
    await wrapper.setProps({ modelValue: 'transfer' })
    expect(pressed(wrapper)[1]).toEqual(['Chuyển khoản', 'true'])
  })
  it('keeps a number a number', async () => {
    const wrapper = mount(SegmentedControl, { props: { modelValue: 1, options: UNITS } })
    expect(pressed(wrapper)[0]).toEqual(['Đồng', 'true'])
    await wrapper.findAll('button')[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[1000]])
  })
  it('says what is being chosen', () => {
    const wrapper = mount(SegmentedControl, { props: { modelValue: 1, options: UNITS, label: 'Đơn vị gõ' } })
    expect(wrapper.get('[role="group"]').attributes('aria-label')).toBe('Đơn vị gõ')
  })
})

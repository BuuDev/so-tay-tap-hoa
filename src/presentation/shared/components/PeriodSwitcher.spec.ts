// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PeriodSwitcher from './PeriodSwitcher.vue'

const make = (props: { prevDisabled?: boolean; nextDisabled?: boolean } = {}) => {
  const wrapper = mount(PeriodSwitcher, {
    props: { label: 'Tháng 3 năm 2026', prevLabel: 'Tháng trước', nextLabel: 'Tháng sau', ...props },
  })
  const press = (name: string) => wrapper.get<HTMLButtonElement>(`button[aria-label="${name}"]`).element.click()
  return { wrapper, press }
}

describe('PeriodSwitcher', () => {
  it('shows the period and tells which way was pressed', () => {
    const { wrapper, press } = make()
    expect(wrapper.text()).toBe('Tháng 3 năm 2026')
    press('Tháng trước')
    expect(wrapper.emitted('prev')).toHaveLength(1)
    expect(wrapper.emitted('next')).toBeUndefined()
    press('Tháng sau')
    expect(wrapper.emitted('next')).toHaveLength(1)
    expect(wrapper.emitted('prev')).toHaveLength(1)
  })
  it.each([
    ['prev', { prevDisabled: true }, 'next'],
    ['next', { nextDisabled: true }, 'prev'],
  ] as const)('tells nothing about "%s" when that way is closed', (closed, props, other) => {
    const { wrapper, press } = make(props)
    press('Tháng trước')
    press('Tháng sau')
    expect(wrapper.emitted(closed)).toBeUndefined()
    expect(wrapper.emitted(other)).toHaveLength(1)
  })
})

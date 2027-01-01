// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatusBadge from './StatusBadge.vue'

describe('StatusBadge', () => {
  it.each([
    ['only when asked', { nowrap: true }, true],
    ['not by itself', {}, false],
  ])('keeps its words on one line %s', (_name, props, kept) => {
    const wrapper = mount(StatusBadge, { props, slots: { default: 'Đang dùng' } })
    expect(wrapper.text()).toBe('Đang dùng')
    expect(wrapper.classes('nowrap')).toBe(kept)
  })
})

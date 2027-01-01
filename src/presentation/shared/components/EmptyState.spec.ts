// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import EmptyState from './EmptyState.vue'

describe('EmptyState', () => {
  it('shows only its words when nothing else is given', () => {
    const wrapper = mount(EmptyState, { props: { text: 'Chưa có khoản nào.' } })
    expect(wrapper.text()).toBe('Chưa có khoản nào.')
    expect(wrapper.find('img').exists()).toBe(false)
  })
  it('shows a picture that is not read out, and a button', () => {
    const wrapper = mount(EmptyState, {
      props: { text: 'Chưa có khoản nào.', image: '/so.png' },
      slots: { default: '<button>Ghi khoản đầu</button>' },
    })
    expect(wrapper.get('img').attributes()).toMatchObject({ src: '/so.png', alt: '' })
    expect(wrapper.get('button').text()).toBe('Ghi khoản đầu')
  })
})

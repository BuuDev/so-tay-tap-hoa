// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import BaseCard from './BaseCard.vue'

describe('BaseCard', () => {
  it('passes on the submit of a card that is a form', async () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const wrapper = mount(BaseCard, {
      props: { as: 'form', title: 'Thông tin cửa hàng' },
      attrs: { onSubmit: submit },
      slots: { default: '<button type="submit">Lưu</button>' },
      attachTo: document.body,
    })
    expect(wrapper.element.tagName).toBe('FORM')
    wrapper.get('button').element.click()
    expect(submit).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })
  it('is a section with its title as a heading', () => {
    const wrapper = mount(BaseCard, { props: { title: 'Cỡ chữ' } })
    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.get('h3').text()).toBe('Cỡ chữ')
    expect(
      mount(BaseCard, { props: { title: 'Cỡ chữ', headingLevel: 2 } })
        .get('h2')
        .text(),
    ).toBe('Cỡ chữ')
  })
  it('draws no head without a title', () => {
    const wrapper = mount(BaseCard, { slots: { default: '<p>Nội dung</p>' } })
    expect(wrapper.find('h1, h2, h3, h4').exists()).toBe(false)
    expect([...wrapper.element.children].map((e) => e.tagName)).toEqual(['P'])
  })
})

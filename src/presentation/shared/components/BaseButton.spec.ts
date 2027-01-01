// @vitest-environment happy-dom
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import BaseButton from './BaseButton.vue'

enableAutoUnmount(afterEach)

type Props = InstanceType<typeof BaseButton>['$props']
const make = (props: Props = {}) => {
  const click = vi.fn()
  const wrapper = mount(BaseButton, {
    props,
    attrs: { onClick: click },
    slots: { default: 'Lưu', icon: '<i class="mark" />' },
    attachTo: document.body,
  })
  return { wrapper, click, element: wrapper.element as HTMLElement }
}
const BLOCKED: [string, Props][] = [
  ['busy', { busy: true }],
  ['disabled', { disabled: true }],
  ['both', { busy: true, disabled: true }],
]

describe('BaseButton', () => {
  it('is a plain button that passes a press on', () => {
    const { wrapper, click, element } = make()
    expect(element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.attributes('aria-busy')).toBeUndefined()
    element.click()
    expect(click).toHaveBeenCalledTimes(1)
  })
  it.each(BLOCKED)('does nothing when pressed while %s', (_name, props) => {
    const { click, element } = make(props)
    element.click()
    expect(click).not.toHaveBeenCalled()
  })
  it('says it is busy, and shows that in place of its icon', async () => {
    const { wrapper } = make()
    expect(wrapper.find('.mark').exists()).toBe(true)
    await wrapper.setProps({ busy: true })
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.mark').exists()).toBe(false)
    expect(wrapper.text()).toBe('Lưu')
  })
  it('takes the focus when asked', () => {
    const { wrapper, element } = make()
    expect(document.activeElement).not.toBe(element)
    wrapper.vm.focus()
    expect(document.activeElement).toBe(element)
  })
})

describe('BaseButton in a form', () => {
  const inForm = (props: Props) => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const button = () => h(BaseButton, props, () => 'Lưu')
    const Form = defineComponent({ setup: () => () => h('form', { onSubmit: submit }, button()) })
    mount(Form, { attachTo: document.body }).get('button').element.click()
    return submit
  }
  it('sends the form only as type "submit"', () => {
    expect(inForm({ type: 'submit' })).toHaveBeenCalledTimes(1)
    expect(inForm({})).not.toHaveBeenCalled()
  })
  it.each(BLOCKED)('does not send the form while %s', (_name, props) => {
    expect(inForm({ type: 'submit', ...props })).not.toHaveBeenCalled()
  })
})

describe('BaseButton with an address', () => {
  it('is a link', () => {
    const { wrapper, element } = make({ href: '#nhac' })
    expect(element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('#nhac')
    expect(wrapper.attributes('type')).toBeUndefined()
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })
  it.each(BLOCKED)('is a button that cannot be pressed while %s', (_name, props) => {
    const { wrapper, click, element } = make({ href: '#nhac', ...props })
    expect(element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('href')).toBeUndefined()
    expect((element as HTMLButtonElement).disabled).toBe(true)
    element.click()
    expect(click).not.toHaveBeenCalled()
  })
  it('takes the focus when asked', () => {
    const { wrapper, element } = make({ href: '#nhac' })
    wrapper.vm.focus()
    expect(document.activeElement).toBe(element)
  })
})

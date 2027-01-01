// @vitest-environment happy-dom
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import BaseField from './BaseField.vue'
import TextInput from './TextInput.vue'

enableAutoUnmount(afterEach)

type Props = Omit<InstanceType<typeof BaseField>['$props'], 'label'>
const field = (label: string, props: Props = {}) =>
  h(
    BaseField,
    { label, ...props },
    {
      default: ({ control }: { control: Record<string, unknown> }) => h(TextInput, { modelValue: '', ...control }),
    },
  )
const make = (props: Props = {}) =>
  mount(defineComponent({ setup: () => () => field('Số điện thoại', props) }), { attachTo: document.body })
/** The texts that `aria-describedby` leads to, in order. */
const described = (wrapper: ReturnType<typeof make>) =>
  (wrapper.get('input').attributes('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent)

describe('BaseField', () => {
  it.each([{}, { id: 'phone' }])('ties its label to the box: %o', (props) => {
    const wrapper = make(props)
    const label = wrapper.get<HTMLLabelElement>('label')
    expect(label.text()).toBe('Số điện thoại')
    expect(wrapper.get('input').attributes('id')).toBeTruthy()
    expect(label.attributes('for')).toBe(wrapper.get('input').attributes('id'))
    if (props.id) expect(wrapper.get('input').attributes('id')).toBe(props.id)
  })
  it.each<[string, Props, string[]]>([
    ['a hint', { hint: '10 số' }, ['10 số']],
    ['an error', { error: 'Chưa đúng' }, ['Chưa đúng']],
    ['both', { hint: '10 số', error: 'Chưa đúng' }, ['10 số', 'Chưa đúng']],
  ])('describes the box with %s', (_name, props, texts) => {
    expect(described(make(props))).toEqual(texts)
  })
  it.each<Props>([{}, { hint: '', error: '' }])('describes nothing when there is nothing to say: %o', (props) => {
    const wrapper = make(props)
    expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.findAll('p')).toHaveLength(0)
  })
  it('marks the box and says the error at once; a hint alone does neither', () => {
    const wrong = make({ error: 'Chưa đúng' })
    expect(wrong.get('input').attributes('aria-invalid')).toBe('true')
    expect(wrong.get('[role="alert"]').text()).toBe('Chưa đúng')
    const fine = make({ hint: '10 số' })
    expect(fine.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(fine.find('[role="alert"]').exists()).toBe(false)
  })
  it('clears the mark when the error goes away', async () => {
    const error = ref<string | undefined>('Chưa đúng')
    const Screen = defineComponent({ setup: () => () => field('Số', { error: error.value }) })
    const wrapper = mount(Screen, { attachTo: document.body })
    error.value = undefined
    await wrapper.vm.$nextTick()
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()
  })
  it('never gives two fields the same id', () => {
    const says = { hint: 'gợi ý', error: 'lỗi' }
    const Two = defineComponent({ setup: () => () => [field('Một', says), field('Hai', says)] })
    const wrapper = mount(Two, { attachTo: document.body })
    const ids = wrapper.findAll('[id]').map((e) => e.attributes('id'))
    expect(ids.length).toBeGreaterThanOrEqual(6)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('names a group of buttons as one, without a label that points nowhere', () => {
    const wrapper = mount(BaseField, {
      props: { label: 'Nhận tiền bằng', group: true, hint: 'Chọn một', id: 'method' },
      slots: { default: '<button>Tiền mặt</button><button>Chuyển khoản</button>' },
      attachTo: document.body,
    })
    const group = wrapper.get('[role="group"]')
    const led = (name: string) => document.getElementById(group.attributes(name) ?? '')?.textContent?.trim()
    expect(led('aria-labelledby')).toBe('Nhận tiền bằng')
    expect(led('aria-describedby')).toBe('Chọn một')
    expect(wrapper.find('label').exists()).toBe(false)
  })
})

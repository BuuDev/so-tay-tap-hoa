// @vitest-environment happy-dom
// The buttons under the box for an amount.
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import AmountInput from './AmountInput.vue'
import { AMOUNT } from './entry.texts'
import QuickAmounts from './QuickAmounts.vue'

const MOST = 999_999_999_999

const load = (start: number, quick = true) => {
  const value = ref(start)
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(AmountInput, {
          modelValue: value.value,
          'onUpdate:modelValue': (next: number) => (value.value = next),
          label: 'Số tiền',
          id: 'money',
          quick,
        }),
    }),
  )
  const button = (name: string) => {
    const found = wrapper.findAll('button').find((b) => b.text() === name)
    if (!found) throw new Error(`No button "${name}"`)
    return found
  }
  const press = async (name: string) => {
    await button(name).trigger('click')
    await flushPromises()
  }
  return { value, wrapper, button, press, box: wrapper.get<HTMLInputElement>('input#money') }
}

describe('AmountInput', () => {
  it.each(AMOUNT.quick)('"$label" adds $amount to what is there', async ({ label, amount }) => {
    const { value, press, box } = load(0)
    await press(label)
    expect(value.value).toBe(amount)
    await press(label)
    expect(value.value).toBe(2 * amount)
    expect(box.element.value.replaceAll('.', '')).toBe(String(2 * amount))
  })
  it('"Thêm 000" makes thousands of it', async () => {
    const { value, press, box } = load(250)
    await press(AMOUNT.addZeros)
    expect(value.value).toBe(250_000)
    expect(box.element.value).toBe('250.000')
  })
  it('"Xoá số" empties the box', async () => {
    const { value, press, box } = load(250_000)
    await press(AMOUNT.clear)
    expect(value.value).toBe(0)
    expect(box.element.value).toBe('')
  })
  it('has nothing to clear or to add zeros to while it is empty', () => {
    const { button } = load(0)
    for (const name of [AMOUNT.addZeros, AMOUNT.clear]) expect(button(name).attributes('disabled')).toBeDefined()
  })
  it.each([AMOUNT.addZeros, ...AMOUNT.quick.map((step) => step.label)])(
    'keeps the amount when "%s" would make it too large',
    async (name) => {
      const { value, press } = load(MOST)
      await press(name)
      expect(value.value).toBe(MOST)
    },
  )
  it('has no such buttons unless asked for', () => {
    expect(load(0, false).wrapper.findAll('button')).toHaveLength(0)
  })
})

describe('QuickAmounts', () => {
  it('asks for the new amount and sends no form', async () => {
    const wrapper = mount(QuickAmounts, { props: { modelValue: 5 } })
    for (const button of wrapper.findAll('button')) {
      expect(button.attributes('type')).toBe('button')
      await button.trigger('click')
    }
    expect(wrapper.emitted('update:modelValue')).toEqual([[100_005], [500_005], [1_000_005], [5000], [0]])
  })
})

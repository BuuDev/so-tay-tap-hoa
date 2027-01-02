// @vitest-environment happy-dom
// An amount and its "đ" are one piece that does not break; the sentence reads as it was given.
import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import BigMoney from './BigMoney.vue'
import MoneyText from './MoneyText.vue'

const show = (text: string) => {
  const wrapper = mount(defineComponent({ render: () => h('p', [h(MoneyText, { text })]) }))
  return { said: wrapper.element.textContent, amounts: wrapper.findAll('.base-amount').map((a) => a.text()) }
}
const source = (name: string) => readFileSync(`src/presentation/shared/components/${name}.vue`, 'utf8')

describe('MoneyText', () => {
  it.each<[string, string[]]>([
    ['Đã ghi 1.250.000 đ cho ngày 05/03/2026.', ['1.250.000 đ']],
    ['1 đ', ['1 đ']],
    ['Cả hai đều là 999.999.999.999 đ.', ['999.999.999.999 đ']],
    ['Vừa gõ 5.000 đ và 7.000.000 đ nhưng chưa bấm "Ghi vào sổ".', ['5.000 đ', '7.000.000 đ']],
  ])('keeps the amounts of "%s" whole', (text, amounts) => {
    expect(show(text)).toEqual({ said: text, amounts })
  })
  it.each(['', 'Đã xoá số tổng cả tháng.', 'Đã khôi phục 12 khoản từ tệp.', 'Từ 1.000 đồng, 3 điểm, 2 đơn.'])(
    'finds no amount in "%s", and changes none of it',
    (text) => {
      expect(show(text)).toEqual({ said: text, amounts: [] })
    },
  )
  it('has a style that does not let an amount break', () => {
    expect(source('MoneyText')).toMatch(/\.base-amount\s*\{[^}]*white-space:\s*nowrap/)
  })
})

describe('BigMoney', () => {
  it.each(['0 đ', '1.250.000 đ', '999.999.999.999 đ'])('shows %s in one piece that does not break', (text) => {
    const wrapper = mount(BigMoney, { props: { text } })
    expect(wrapper.element.childNodes).toHaveLength(1)
    expect(wrapper.element.textContent).toBe(text)
    expect(wrapper.classes()).toContain('base-big-money')
    expect(source('BigMoney')).toMatch(/\.base-big-money\s*\{[^}]*white-space:\s*nowrap/)
  })
})

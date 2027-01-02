// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import DisclosureBox from './DisclosureBox.vue'

const make = (attrs: Record<string, unknown> = {}) =>
  mount(DisclosureBox, {
    props: { title: 'Mức thuế' },
    attrs,
    slots: { default: '<p>Nội dung</p>' },
    attachTo: document.body,
  })

describe('DisclosureBox', () => {
  it('is folded at first, and its title unfolds and folds it', () => {
    const wrapper = make()
    const details = wrapper.get<HTMLDetailsElement>('details').element
    const title = wrapper.get<HTMLElement>('summary')
    expect(title.text()).toBe('Mức thuế')
    expect(wrapper.get('p').element.closest('summary')).toBeNull()
    expect(details.open).toBe(false)
    title.element.click()
    expect(details.open).toBe(true)
    title.element.click()
    expect(details.open).toBe(false)
    wrapper.unmount()
  })
  it('can start unfolded', () => {
    const wrapper = make({ open: true })
    expect(wrapper.get<HTMLDetailsElement>('details').element.open).toBe(true)
    wrapper.unmount()
  })
  it('shows the hint after the title, in the strip that opens it, and apart when read out', () => {
    const wrapper = mount(DisclosureBox, { props: { title: 'Mức thuế', hint: 'Bấm để mở' } })
    expect(wrapper.get('summary').text()).toMatch(/^Mức thuế\s+Bấm để mở$/)
  })
  it('leaves no trace of a hint that was not given', () => {
    expect(make().find('.hint').exists()).toBe(false)
  })
})

describe('words in brackets at the end of a title', () => {
  const titled = (title: string) => mount(DisclosureBox, { props: { title } }).get('summary')
  const css = readFileSync('src/presentation/shared/components/DisclosureBox.vue', 'utf8').split('<style')[1] ?? ''

  it('stand in a block of their own that is not broken while it fits a line', () => {
    const summary = titled('Mức thuế (chỉ sửa khi luật đổi)')
    expect(summary.text()).toBe('Mức thuế (chỉ sửa khi luật đổi)')
    const whole = summary.findAll('*').filter((el) => el.element.textContent === '(chỉ sửa khi luật đổi)')
    expect(whole).toHaveLength(1)
    const rules = whole[0]?.classes().map((name) => css.match(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`))?.[1] ?? '')
    expect(rules?.join()).toMatch(/display:\s*inline-block|white-space:\s*nowrap/)
  })
  it.each(['Mức thuế', 'Mức (thuế) năm nay'])('are not looked for elsewhere: %s', (title) => {
    const summary = titled(title)
    expect(summary.text()).toBe(title)
    expect(summary.find('.aside').exists()).toBe(false)
  })
})

describe('a DisclosureBox inside another', () => {
  const nested = () =>
    mount(DisclosureBox, {
      props: { title: 'Ngoài' },
      slots: { default: () => h(DisclosureBox, { title: 'Trong' }, () => 'Nội dung') },
      attachTo: document.body,
    })
  /** The selectors of the sheet that turn an arrow, as the browser sees them. */
  const turning = () => {
    const css = readFileSync('src/presentation/shared/components/DisclosureBox.vue', 'utf8').split('<style')[1] ?? ''
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}>]*(?:>[^{}>]*)*)\{([^}]*)\}/g)
    return [...rules]
      .filter((rule) => /rotate/.test(rule[2] ?? ''))
      .map((rule) => (rule[1] ?? '').replace(/:deep\(([^)]*)\)/g, '$1').trim())
  }

  it('stays folded, its arrow too, when the outer one is opened', () => {
    const wrapper = nested()
    const [outer, inner] = wrapper.findAll<HTMLDetailsElement>('details').map((d) => d.element)
    const turned = () => turning().flatMap((selector) => [...document.querySelectorAll(selector)])
    expect(turning()).toHaveLength(1)
    expect(turned()).toEqual([])
    wrapper.get<HTMLElement>('summary').element.click()
    expect([outer?.open, inner?.open]).toEqual([true, false])
    expect(turned().map((arrow) => arrow.closest('details'))).toEqual([outer])
    inner?.querySelector('summary')?.click()
    expect(turned().map((arrow) => arrow.closest('details'))).toEqual([outer, inner])
    wrapper.unmount()
  })
})

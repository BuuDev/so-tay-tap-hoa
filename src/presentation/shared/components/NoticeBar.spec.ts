// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import NoticeBar from './NoticeBar.vue'

const TONES = ['info', 'ok', 'warning', 'error'] as const

describe('NoticeBar', () => {
  it.each(TONES)('has no role as a standing note: %s', (tone) => {
    const wrapper = mount(NoticeBar, { props: { tone, title: 'Tên' }, slots: { default: 'Câu' } })
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.find('[role]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Tên')
    expect(wrapper.text()).toContain('Câu')
  })
  it.each(TONES)('is read out when it comes from something just done: %s', (tone) => {
    const wrapper = mount(NoticeBar, { props: { tone, live: true }, slots: { default: 'Câu' } })
    expect(['status', 'alert']).toContain(wrapper.attributes('role'))
  })
  it('shows its buttons', () => {
    const wrapper = mount(NoticeBar, { slots: { actions: '<button>Mở</button>' } })
    expect(wrapper.get('button').text()).toBe('Mở')
  })
  it('can be closed when it is told how to call that, and says so once per press', async () => {
    const wrapper = mount(NoticeBar, { props: { closeLabel: 'Đóng thông báo' }, slots: { default: 'Câu' } })
    const button = wrapper.get('button')
    expect(button.attributes('aria-label')).toBe('Đóng thông báo')
    expect(wrapper.emitted('close')).toBeUndefined()
    await button.trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.text()).toContain('Câu')
  })
  it.each(TONES)('has nothing to press without such a name: %s', (tone) => {
    const wrapper = mount(NoticeBar, { props: { tone, live: true }, slots: { default: 'Câu' } })
    expect(wrapper.find('button').exists()).toBe(false)
  })
})

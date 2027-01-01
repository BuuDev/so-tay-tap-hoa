// @vitest-environment happy-dom
// S2: the words on the button that declines.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { ask } from '../../../composition/shop'
import AskDialog from './AppQuestion.vue'

enableAutoUnmount(afterEach)

const question = { title: 'Xoá khoản này?', text: '250.000 đ', yes: 'Xoá' }

describe('S2 AskDialog', () => {
  it.each([
    ['the given words', { ...question, no: 'Quay lại' }, 'Quay lại', 'Không'],
    ['"Không" when none are given', question, 'Không', 'Quay lại'],
  ])('shows %s, and that button declines', async (_name, q, shown, absent) => {
    const wrapper = mount(AskDialog, { attachTo: document.body })
    const answer = ask(q)
    await flushPromises()
    const names = wrapper.findAll('button').map((b) => b.text())
    expect(names).toContain(shown)
    expect(names).not.toContain(absent)
    await wrapper
      .findAll('button')
      .find((b) => b.text() === shown)
      ?.trigger('click')
    expect(await answer).toBe(false)
  })
  it('goes back to "Không" for the next question', async () => {
    const wrapper = mount(AskDialog, { attachTo: document.body })
    const first = ask({ ...question, no: 'Quay lại' })
    await flushPromises()
    await wrapper
      .findAll('button')
      .find((b) => b.text() === 'Quay lại')
      ?.trigger('click')
    await first
    void ask(question)
    await flushPromises()
    expect(wrapper.findAll('button').map((b) => b.text())).toContain('Không')
  })
})

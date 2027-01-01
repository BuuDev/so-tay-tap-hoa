// @vitest-environment happy-dom
// The answers of a question. How they look is not checked here, only that a long one has room to go under the other.
import { readFileSync } from 'node:fs'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import AskDialog from './AskDialog.vue'

enableAutoUnmount(afterEach)

const question = { title: 'Đổi tài khoản?', text: 'Sổ cũ chưa lưu trữ xong.', yes: 'Vẫn đổi, chịu mất' }
const open = (over: { no?: string; danger?: boolean } = {}) =>
  mount(AskDialog, { props: { question: { ...question, ...over }, noLabel: 'Không' }, attachTo: document.body })

describe('AskDialog', () => {
  it.each([{}, { danger: true }, { no: 'Quay lại' }])('keeps both answers in one box that may wrap: %j', (over) => {
    const wrapper = open(over)
    const answers = wrapper.findAll('button').filter((b) => [over.no ?? 'Không', question.yes].includes(b.text()))
    expect(answers).toHaveLength(2)
    const box = answers[0]?.element.parentElement
    expect(answers[1]?.element.parentElement).toBe(box)
    expect([...(box?.children ?? [])]).toEqual(answers.map((b) => b.element))
    expect([...(box?.classList ?? [])]).toEqual(expect.arrayContaining(['row', 'wrap']))
  })
  it('has the shared style that lets such a box wrap', () => {
    const css = readFileSync('src/presentation/shared/styles/base.css', 'utf8')
    expect(css).toMatch(/\.row\.wrap\s*\{[^}]*flex-wrap:\s*wrap/)
  })
  it('answers by the button that was pressed', async () => {
    const wrapper = open()
    for (const button of wrapper.findAll('button').filter((b) => ['Không', question.yes].includes(b.text()))) {
      await button.trigger('click')
    }
    expect(wrapper.emitted('answer')).toEqual([[false], [true]])
  })
})

// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ActionRow from './ActionRow.vue'

const row = (mainLast?: boolean) =>
  mount(ActionRow, { props: { mainLast }, slots: { default: '<button>Thôi</button><button>Lưu thay đổi</button>' } })

describe('ActionRow', () => {
  it.each([undefined, true])('keeps the buttons in the order they were written, mainLast %s', (mainLast) => {
    expect([...row(mainLast).element.children].map((b) => b.textContent)).toEqual(['Thôi', 'Lưu thay đổi'])
  })
  it('is marked only when the main one goes under the others', () => {
    expect(row().classes()).not.toContain('main-last')
    expect(row(true).classes()).toContain('main-last')
  })
})

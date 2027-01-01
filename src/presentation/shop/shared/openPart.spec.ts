// @vitest-environment happy-dom
// Going from a button to the very part of a screen it promised.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { question, view } from '../../../composition/shop'
import { openPart, PARTS } from './openPart'
import { guardEdit } from './unfinished'

enableAutoUnmount(afterEach)

let scrolled: { id: string; open: boolean | undefined; screen: string }[]

beforeEach(() => {
  scrolled = []
  view.value = 'today'
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
    scrolled.push({ id: this.id, open: (this as HTMLDetailsElement).open, screen: view.value })
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('openPart', () => {
  it('opens the screen, unfolds the part, then scrolls to it', async () => {
    document.body.innerHTML = `<details id="${PARTS.backup}"><summary>x</summary></details>`
    await openPart('settings', 'backup')
    expect(document.querySelector('details')?.open).toBe(true)
    expect(scrolled).toEqual([{ id: PARTS.backup, open: true, screen: 'settings' }])
  })
  it('leaves a part that is already unfolded open', async () => {
    document.body.innerHTML = `<details id="${PARTS.backup}" open></details>`
    await openPart('settings', 'backup')
    expect(document.querySelector('details')?.open).toBe(true)
    expect(scrolled).toHaveLength(1)
  })
  it('scrolls to a part that does not fold', async () => {
    document.body.innerHTML = `<section id="other"></section><section id="${PARTS.account}"></section>`
    await openPart('settings', 'account')
    expect(scrolled.map((s) => s.id)).toEqual([PARTS.account])
  })
  it('still opens the screen when the part is not on it', async () => {
    await openPart('settings', 'installGuide')
    expect(view.value).toBe('settings')
    expect(scrolled).toEqual([])
  })
})

describe('openPart while an entry on screen has a changed amount', () => {
  const prepare = vi.fn(() => view.value)
  /** Asks to open the backup part; `done` is settled once the question is answered. */
  const open = async () => {
    prepare.mockClear()
    mount(
      defineComponent({
        setup: () => guardEdit(() => ({ before: 100_000, typed: 250_000 })),
        render: () => null,
      }),
    )
    document.body.innerHTML = `<details id="${PARTS.backup}"></details>`
    const done = openPart('settings', 'backup', prepare)
    await flushPromises()
    return { done, folded: () => !document.querySelector('details')?.open }
  }

  it('does nothing before the person has answered', async () => {
    const { done, folded } = await open()
    expect(question.value).not.toBeNull()
    expect(prepare).not.toHaveBeenCalled()
    expect({ view: view.value, folded: folded(), scrolled }).toEqual({ view: 'today', folded: true, scrolled: [] })
    question.value?.answer(false)
    await done
  })
  it('neither prepares, opens, unfolds nor scrolls when the person stays', async () => {
    const { done, folded } = await open()
    question.value?.answer(false)
    await done
    await flushPromises()
    expect(prepare).not.toHaveBeenCalled()
    expect({ view: view.value, folded: folded(), scrolled }).toEqual({ view: 'today', folded: true, scrolled: [] })
  })
  it('prepares once, then opens the part, when the person leaves', async () => {
    const { done } = await open()
    question.value?.answer(true)
    await done
    expect(prepare).toHaveBeenCalledTimes(1)
    expect(scrolled).toEqual([{ id: PARTS.backup, open: true, screen: 'settings' }])
  })
})

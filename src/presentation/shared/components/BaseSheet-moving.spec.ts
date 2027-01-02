// @vitest-environment happy-dom
// Opening at the top, the part that stays at the bottom, and closing with and without a way to move.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BaseSheet from './BaseSheet.vue'

enableAutoUnmount(afterEach)

const sheet = (props: { withClose?: boolean } = {}, slots: Record<string, string> = {}) => {
  const wrapper = mount(BaseSheet, {
    props: { open: true, title: 'Ghi bù', ...props },
    slots: { default: '<p id="inside">Nội dung</p>', ...slots },
    attachTo: document.body,
  })
  const box = wrapper.get<HTMLDialogElement>('dialog').element
  const turn = async (open: boolean) => {
    await wrapper.setProps({ open })
    await flushPromises()
  }
  return { wrapper, box, turn }
}

describe('BaseSheet', () => {
  it('is at the top of what it holds every time it opens', async () => {
    const { box, turn } = sheet()
    await flushPromises()
    box.scrollTop = 300
    await turn(false)
    box.scrollTop = 300 // Safari brings the old place back.
    await turn(true)
    expect(box.scrollTop).toBe(0)
  })
  it('stays where it was scrolled to while it is open', async () => {
    const { wrapper, box } = sheet()
    await flushPromises()
    box.scrollTop = 300
    await wrapper.setProps({ title: 'Tên khác' })
    await flushPromises()
    expect(box.scrollTop).toBe(300)
  })
  it('is shut at once where nothing can move, and leaves nothing behind', async () => {
    const { wrapper, box } = sheet()
    const before = document.body.children.length
    const closing = wrapper.setProps({ open: false })
    await closing
    expect(box.open).toBe(false)
    expect(wrapper.find('#inside').exists()).toBe(false)
    expect(document.body.children).toHaveLength(before)
  })
  it('shows the footer after the content, and no empty one', () => {
    const { wrapper } = sheet({}, { footer: '<button id="answer">Đồng ý</button>' })
    const answer = wrapper.get('#answer').element
    const order = wrapper.get('#inside').element.compareDocumentPosition(answer)
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(wrapper.get('.sheet-foot').element.contains(answer)).toBe(true)
    expect(sheet().wrapper.find('.sheet-foot').exists()).toBe(false)
  })
  it('has no button to close it with withClose false, though Esc still asks to', async () => {
    const { wrapper } = sheet({ withClose: false })
    expect(wrapper.findAll('button')).toHaveLength(0)
    await wrapper.get('dialog').trigger('cancel')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})

describe('the picture of a closed sheet that moves away', () => {
  let finish: () => void
  let moving: boolean
  const pictures = () => [...document.querySelectorAll('.leaving')]

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    moving = true
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>
    proto.showPopover = vi.fn()
    proto.getAnimations = () =>
      moving
        ? [
            {
              addEventListener: (_type: string, then: () => void) => (finish = then),
              effect: { getComputedTiming: () => ({ endTime: 250 }) },
            },
          ]
        : []
  })
  afterEach(() => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>
    delete proto.showPopover
    delete proto.getAnimations
    document.body.innerHTML = ''
    vi.useRealTimers()
  })

  it('shows what the sheet held while the sheet itself is shut already', async () => {
    const { box, turn } = sheet()
    await turn(false)
    expect(box.open).toBe(false)
    expect(pictures()).toHaveLength(1)
    expect(pictures()[0]?.textContent).toContain('Nội dung')
  })
  it('can be neither pressed nor found by an id that belongs to the sheet', async () => {
    const { turn } = sheet()
    await turn(false)
    expect((pictures()[0] as HTMLElement).inert).toBe(true)
    expect(document.getElementById('inside')).toBeNull()
  })
  it('is cleared away when it has moved', async () => {
    const { turn } = sheet()
    await turn(false)
    finish()
    expect(pictures()).toHaveLength(0)
  })
  it('is cleared away as well when the browser never says it has moved', async () => {
    const { turn } = sheet()
    await turn(false)
    vi.advanceTimersByTime(1000)
    expect(pictures()).toHaveLength(0)
  })
  it('is not left there when nothing moves', async () => {
    moving = false
    const { turn } = sheet()
    await turn(false)
    expect(pictures()).toHaveLength(0)
  })
})

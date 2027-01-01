// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import BaseSheet from './BaseSheet.vue'

enableAutoUnmount(afterEach)

const sheet = () =>
  mount(BaseSheet, {
    props: { open: true, title: 'Ghi bù' },
    slots: { default: '<p class="inside">Nội dung</p>' },
    attachTo: document.body,
  })

describe('R10 BaseSheet', () => {
  it('ignores a tap on the dark area, which the browser reports on the dialog itself', async () => {
    const wrapper = sheet()
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      await wrapper.get('dialog').trigger(type, { clientX: 1, clientY: 1 })
    }
    expect(wrapper.emitted('close')).toBeUndefined()
  })
  it('ignores a tap on its content', async () => {
    const wrapper = sheet()
    await wrapper.get('.inside').trigger('click')
    expect(wrapper.emitted('close')).toBeUndefined()
  })
  it('closes with the Đóng button', async () => {
    const wrapper = sheet()
    const button = wrapper.findAll('button').find((b) => b.text().includes('Đóng'))
    await button?.trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
  it('closes on the cancel event (Esc)', async () => {
    const wrapper = sheet()
    await wrapper.get('dialog').trigger('cancel')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})

describe('S3 BaseSheet shut by the browser itself', () => {
  const box = (wrapper: ReturnType<typeof sheet>) => wrapper.get('dialog').element as HTMLDialogElement

  it('opens again and asks to close exactly once', async () => {
    const wrapper = sheet()
    expect(box(wrapper).open).toBe(true)
    box(wrapper).close()
    await flushPromises()
    expect(box(wrapper).open).toBe(true)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
  it('asks once for an Esc that cannot be held back', async () => {
    const wrapper = sheet()
    box(wrapper).dispatchEvent(new Event('cancel', { cancelable: false }))
    box(wrapper).close()
    await flushPromises()
    expect(box(wrapper).open).toBe(true)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
  it('opens again every time it happens', async () => {
    const wrapper = sheet()
    for (const times of [1, 2]) {
      box(wrapper).close()
      await flushPromises()
      expect(box(wrapper).open).toBe(true)
      expect(wrapper.emitted('close')).toHaveLength(times)
    }
  })
  it('says nothing when the parent closes it', async () => {
    const wrapper = sheet()
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(box(wrapper).open).toBe(false)
    expect(wrapper.emitted('close')).toBeUndefined()
  })
  it('stays closed, with one close in all, when the parent then agrees', async () => {
    const wrapper = sheet()
    box(wrapper).close()
    await flushPromises()
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(box(wrapper).open).toBe(false)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})

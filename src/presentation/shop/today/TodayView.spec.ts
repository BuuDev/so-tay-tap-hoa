// @vitest-environment happy-dom
// R9: what is typed on the Today screen survives going to another tab.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const load = async () => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  const TodayView = (await import('./TodayView.vue')).default
  const open = () => {
    const wrapper = mount(TodayView, { attachTo: document.body })
    const button = (name: string) => {
      const found = wrapper.findAll('button').find((b) => b.text() === name)
      if (!found) throw new Error(`No button "${name}"`)
      return found
    }
    const pressed = (name: string) => button(name).attributes('aria-pressed')
    const amount = () => wrapper.get<HTMLInputElement>('input#today-amount')
    const note = () => wrapper.get<HTMLTextAreaElement>('textarea#today-note')
    return { wrapper, button, pressed, amount, note }
  }
  return { store, open }
}

const typeDraft = async (screen: ReturnType<Awaited<ReturnType<typeof load>>['open']>) => {
  await screen.button('Hôm qua').trigger('click')
  await screen.amount().setValue('765432')
  await screen.button('Chuyển khoản').trigger('click')
  await screen.note().setValue('chị Tư lấy gạo')
  await flushPromises()
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('R9 the draft on the Today screen', () => {
  it('is all there after the screen is removed and shown again', async () => {
    const { open } = await load()
    const first = open()
    await typeDraft(first)
    first.wrapper.unmount()
    const again = open()
    expect(again.amount().element.value).toBe('765.432')
    expect(again.note().element.value).toBe('chị Tư lấy gạo')
    expect(again.pressed('Chuyển khoản')).toBe('true')
    expect(again.pressed('Tiền mặt')).toBe('false')
    expect(again.pressed('Hôm qua')).toBe('true')
    expect(again.pressed('Hôm nay')).toBe('false')
  })
  it('is then saved once, on the chosen day', async () => {
    const { store, open } = await load()
    const first = open()
    await typeDraft(first)
    first.wrapper.unmount()
    const again = open()
    await again.wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(store.entries.value).toHaveLength(1)
    expect(store.entries.value[0]).toMatchObject({
      date: '2026-03-09',
      amount: 765_432,
      method: 'transfer',
      note: 'chị Tư lấy gạo',
    })
  })
  it('is never written to the device, even when something else is saved', async () => {
    const { store, open } = await load()
    const first = open()
    await typeDraft(first)
    store.updateSettings({ shopName: 'Cô Ba' })
    first.wrapper.unmount()
    const kept = JSON.stringify(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)]))
    expect(kept).toContain('Cô Ba')
    expect(kept).not.toContain('765432')
    expect(kept).not.toContain('chị Tư lấy gạo')
    // The app opened afresh starts with an empty form.
    const fresh = (await load()).open()
    expect(fresh.amount().element.value).toBe('')
    expect(fresh.note().element.value).toBe('')
  })
})

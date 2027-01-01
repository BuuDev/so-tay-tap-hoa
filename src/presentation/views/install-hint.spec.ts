// @vitest-environment happy-dom
// S9, S10: telling the person how to put the book on the home screen.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

enableAutoUnmount(afterEach)
vi.mock('../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const PROPS = ['standalone', 'userAgent', 'maxTouchPoints'] as const
const WEBKIT = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0'
const IPHONE = `Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ${WEBKIT} Mobile/15E148 Safari/604.1`
const MAC = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${WEBKIT} Safari/605.1.15`
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36'

const device = (userAgent: string, { standalone = false, touch = 5, mode = 'browser' } = {}) => {
  for (const [name, value] of Object.entries({ userAgent, standalone, maxTouchPoints: touch })) {
    Object.defineProperty(navigator, name, { configurable: true, value })
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.replace(/\s/g, '') === `(display-mode:${mode})`,
    media: query,
  }))
}

const open = async (screen: 'today' | 'settings', withEntry = false) => {
  vi.resetModules()
  const store = await import('../../composition/store')
  if (withEntry) {
    store.commitEntries([{ id: 'a', date: store.today.value, amount: 100_000, method: 'cash', note: '' }], 'ok')
  }
  const view = screen === 'today' ? await import('./TodayView.vue') : await import('./SettingsView.vue')
  const wrapper = mount(view.default, { attachTo: document.body })
  const text = () => wrapper.text().replace(/\s+/g, ' ')
  return { store, wrapper, text }
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  for (const name of PROPS) Reflect.deleteProperty(navigator, name)
  vi.unstubAllGlobals()
})

describe('S9 the hint on the Today screen', () => {
  const HINT = 'Thêm sổ ra màn hình chính để lần sau chạm một cái là mở.'
  const CARRY = 'Sổ đã ghi ở đây không tự sang theo. Hãy xem cách mang sổ sang trước.'

  it.each([
    ['an iPhone', IPHONE],
    ['an iPad that calls itself a Macintosh', MAC],
  ])('shows on %s, without the line about the old book while it is empty', async (_name, agent) => {
    device(agent)
    const { text } = await open('today')
    expect(text()).toContain(HINT)
    expect(text()).not.toContain(CARRY)
  })
  it('adds that line once the book has an entry', async () => {
    device(IPHONE)
    const { text } = await open('today', true)
    expect(text()).toContain(HINT)
    expect(text()).toContain(CARRY)
  })
  it.each([
    ['installed (navigator.standalone)', IPHONE, { standalone: true }],
    ['installed (display mode)', IPHONE, { mode: 'standalone' }],
    ['a Mac', MAC, { touch: 0 }],
    ['an Android phone', ANDROID, {}],
  ])('does not show when it is %s', async (_name, agent, options) => {
    device(agent, options)
    const { text } = await open('today', true)
    expect(text()).not.toContain(HINT)
    expect(text()).not.toContain(CARRY)
  })
  it('"Không cần" hides it for good and says where to find it', async () => {
    device(IPHONE)
    const { store, wrapper, text } = await open('today')
    expect(store.settings.installHintHidden).toBe(false)
    await wrapper.findAll('button').find((b) => b.text() === 'Không cần')?.trigger('click')
    await flushPromises()
    expect(text()).not.toContain(HINT)
    expect(store.settings.installHintHidden).toBe(true)
    expect(store.toast.value).toMatchObject({
      kind: 'ok',
      text: 'Khi cần, vào Cài đặt, xem phần Đưa sổ ra màn hình chính.',
    })
    wrapper.unmount()
    // The app opened afresh reads what was saved on the device.
    const again = await open('today')
    expect(again.store.settings.installHintHidden).toBe(true)
    expect(again.text()).not.toContain(HINT)
  })
})

describe('S10 the card on the Settings screen', () => {
  const TITLE = 'Đưa sổ ra màn hình chính'
  const KEEP = 'Làm trước: giữ lại sổ đã ghi ở đây.'
  const EMPTY = 'Mở sổ mới thấy trống?'

  it('leaves out both parts about the old book while it is empty', async () => {
    device(IPHONE)
    const { text } = await open('settings')
    expect(text()).toContain(TITLE)
    expect(text()).not.toContain(KEEP)
    expect(text()).not.toContain(EMPTY)
  })
  it('has both parts once the book has an entry', async () => {
    device(IPHONE)
    const { text } = await open('settings', true)
    expect(text()).toContain(KEEP)
    expect(text()).toContain(EMPTY)
  })
  it.each([{ standalone: true }, { mode: 'standalone' }])('is not there once installed: %o', async (options) => {
    device(IPHONE, options)
    const { text } = await open('settings', true)
    for (const part of [TITLE, KEEP, EMPTY]) expect(text()).not.toContain(part)
  })
  it.each([false, true])('has five numbered steps for iPhone and iPad (book has entries: %s)', async (withEntry) => {
    device(IPHONE)
    const { wrapper } = await open('settings', withEntry)
    const card = wrapper.findAll('section').find((s) => s.text().includes(TITLE))
    expect(card?.text()).toContain('iPhone, iPad')
    const lists = card?.findAll('ol') ?? []
    expect(lists).toHaveLength(1)
    expect(lists[0]?.findAll('li')).toHaveLength(5)
  })
})

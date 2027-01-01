// @vitest-environment happy-dom
// S10: telling the person how to put the book on the home screen.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

enableAutoUnmount(afterEach)
vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const PROPS = ['standalone', 'userAgent', 'maxTouchPoints'] as const
const WEBKIT = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0'
const IPHONE = `Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ${WEBKIT} Mobile/15E148 Safari/604.1`

const device = (userAgent: string, { standalone = false, touch = 5, mode = 'browser' } = {}) => {
  for (const [name, value] of Object.entries({ userAgent, standalone, maxTouchPoints: touch })) {
    Object.defineProperty(navigator, name, { configurable: true, value })
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.replace(/\s/g, '') === `(display-mode:${mode})`,
    media: query,
  }))
}

const open = async (withEntry = false) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  if (withEntry) {
    store.commitEntries([{ id: 'a', date: store.today.value, amount: 100_000, method: 'cash', note: '' }], 'ok')
  }
  const view = await import('./SettingsView.vue')
  const wrapper = mount(view.default, { attachTo: document.body })
  const text = () => wrapper.text().replace(/\s+/g, ' ')
  return { store, wrapper, text }
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  for (const name of PROPS) Reflect.deleteProperty(navigator, name)
  vi.unstubAllGlobals()
})

describe('S10 the card on the Settings screen', () => {
  const TITLE = 'Thêm ứng dụng vào màn hình chính'
  const KEEP = 'Làm trước: giữ lại sổ đã ghi ở đây.'
  const EMPTY = 'Mở ứng dụng mới mà sổ trống?'

  it('leaves out both parts about the old book while it is empty', async () => {
    device(IPHONE)
    const { text } = await open()
    expect(text()).toContain(TITLE)
    expect(text()).not.toContain(KEEP)
    expect(text()).not.toContain(EMPTY)
  })
  it('has both parts once the book has an entry', async () => {
    device(IPHONE)
    const { text } = await open(true)
    expect(text()).toContain(KEEP)
    expect(text()).toContain(EMPTY)
  })
  it.each([{ standalone: true }, { mode: 'standalone' }])('is not there once installed: %o', async (options) => {
    device(IPHONE, options)
    const { text } = await open(true)
    for (const part of [TITLE, KEEP, EMPTY]) expect(text()).not.toContain(part)
  })
  it.each([false, true])('has five numbered steps for iPhone and iPad (book has entries: %s)', async (withEntry) => {
    device(IPHONE)
    const { wrapper } = await open(withEntry)
    const card = wrapper.findAll('details').find((s) => s.text().includes(TITLE))
    expect(card?.text()).toContain('iPhone, iPad')
    const lists = card?.findAll('ol') ?? []
    expect(lists).toHaveLength(1)
    expect(lists[0]?.findAll('li')).toHaveLength(5)
  })
})

// @vitest-environment happy-dom
// Where the page stands after going to another screen, by a tab or by a button that names a part.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { SyncStatus } from '../../composition/sync'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

/** In order: 'top' each time the page goes to its top, and the id of each part scrolled to. */
let moves: string[]

const load = async (status: SyncStatus | null = null, phone = '0912345678') => {
  vi.resetModules()
  const account = ref({ id: 'u1', phone })
  fake.sync = status === null ? null : { account, status: ref(status), pendingCount: ref(0) }
  const store = await import('../../composition/shop')
  store.commitEntries([{ id: 'a', date: '2026-03-10', amount: 100_000, method: 'cash', note: '' }], 'ok')
  const wrapper = mount((await import('./App.vue')).default, { attachTo: document.body })
  await flushPromises()
  const press = async (name: string, within = 'main') => {
    const button = wrapper.findAll(`${within} button`).find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  moves = []
  return { store, wrapper, press }
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  vi.spyOn(window, 'scrollTo').mockImplementation(((to: ScrollToOptions | number, y?: number) => {
    if ((typeof to === 'number' ? y : to.top) === 0) moves.push('top')
  }) as typeof window.scrollTo)
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
    moves.push(this.id)
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('going to another screen', () => {
  it.each(['Tháng', 'Năm', 'Kê khai', 'Cài đặt'])('starts at the top of %s', async (tab) => {
    const { press } = await load()
    await press(tab, 'nav')
    expect(moves).toContain('top')
  })
})

describe('"Đăng nhập lại" on Today', () => {
  it('opens the sign-in screen at its top, not the account part of Settings', async () => {
    const { store, wrapper, press } = await load('signed-out')
    await press('Đăng nhập lại')
    expect(store.view.value).toBe('signin')
    expect(wrapper.find('#account-password').exists()).toBe(true)
    expect(wrapper.find('#account-part').exists()).toBe(false)
    expect(moves).toEqual(['top'])
  })
})

describe('a button that promises a part of another screen', () => {
  it.each<[string, SyncStatus | null, string, string]>([
    ['Mở phần sao lưu', null, 'settings', 'backup-part'],
    ['Chọn ngày', null, 'month', 'calendar-part'],
  ])('"%s" ends at that part, not at the top', async (name, status, screen, part) => {
    const { store, wrapper, press } = await load(status)
    await press(name)
    expect(store.view.value).toBe(screen)
    expect(wrapper.find(`#${part}`).exists()).toBe(true)
    expect(moves.at(-1)).toBe(part)
  })
  it('"Mở phần sao lưu" ends at "Sao lưu và khôi phục sổ" when signed out of an account without a number', async () => {
    const { store, wrapper, press } = await load('signed-out', '')
    await press('Mở phần sao lưu')
    expect(store.view.value).toBe('settings')
    expect(moves.at(-1)).toBe('backup-part')
    expect(wrapper.get('#backup-part').text()).toContain('Sao lưu và khôi phục sổ')
    expect(wrapper.findAll('#backup-part button').map((b) => b.text())).toContain('Sao lưu ra tệp')
  })
})

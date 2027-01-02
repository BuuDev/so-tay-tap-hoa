// @vitest-environment happy-dom
// How a screen comes in, by the way it was reached, and whose name the bar at the top then carries.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { ViewName } from '../../composition/shop'
import { APP, SCREENS } from './app.texts'
import { SIGN_IN_TEXTS } from './signin/signin.texts'

enableAutoUnmount(afterEach)

vi.mock('../../composition/sync', () => ({
  sync: { account: ref({ id: 'u1', phone: '0912345678' }), status: ref('signed-out'), pendingCount: ref(0) },
  AuthError: class extends Error {},
}))

const SHOP = 'Tạp hoá Cô Ba'

const load = async (start: ViewName = 'today', shopName = SHOP) => {
  vi.resetModules()
  const store = await import('../../composition/shop')
  store.updateSettings({ shopName })
  store.view.value = start
  const wrapper = mount((await import('./App.vue')).default, { attachTo: document.body })
  await flushPromises()
  const go = async (act: () => void) => {
    act()
    await flushPromises()
  }
  const press = async (name: string, within: string) => {
    const button = wrapper.findAll(`${within} button`).find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}" in ${within}`)
    await button.trigger('click')
    await flushPromises()
  }
  const tab = (name: keyof typeof SCREENS) => press(SCREENS[name].label, 'nav')
  /** The way the screen on show came in: '' for one that was simply there. */
  const motion = () =>
    wrapper
      .findAll('main > *')
      .flatMap((screen) => screen.classes())
      .filter((name) => ['switch', 'push', 'pop'].includes(name))
      .join(' ')
  const bar = () => wrapper.get('header.topbar')
  return { store, wrapper, go, press, tab, motion, bar }
}

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

describe('how a screen comes in', () => {
  it('has the first one simply there', async () => {
    expect((await load()).motion()).toBe('')
  })
  it.each(['month', 'year', 'tax', 'settings'] as const)('fades from tab to tab: %s and back', async (name) => {
    const { tab, motion } = await load()
    await tab(name)
    expect(motion()).toBe('switch')
    await tab('today')
    expect(motion()).toBe('switch')
  })
  it.each(['today', 'settings'] as const)('slides to sign-in from %s, and back the other way', async (from) => {
    const { store, go, press, motion, tab } = await load(from)
    await go(store.openSignIn)
    expect(store.view.value).toBe('signin')
    expect(motion()).toBe('push')
    await press(APP.back, 'header')
    expect(store.view.value).toBe(from)
    expect(motion()).toBe('pop')
    await tab('year')
    expect(motion()).toBe('switch')
  })
  it('has the screen before gone at once', async () => {
    const { tab, wrapper } = await load()
    await tab('settings')
    expect(wrapper.find('#today-form').exists()).toBe(false)
  })
})

describe('the name in the bar at the top', () => {
  it('is not that of the shop beside "Quay lại"', async () => {
    const { store, go, bar } = await load()
    expect(bar().text()).toContain(SHOP)
    await go(store.openSignIn)
    expect(bar().text()).toContain(APP.back)
    expect(bar().get('h1').text()).toBe(SIGN_IN_TEXTS.title)
    expect(bar().text()).not.toContain(SHOP)
  })
  it.each([
    [SHOP, SHOP],
    ['', APP.name],
  ])('is that of the shop on Settings (%j), which has its own title on the page', async (shopName, shown) => {
    const { bar, wrapper } = await load('settings', shopName)
    expect(bar().text()).toBe(shown)
    expect(bar().find('h1').exists()).toBe(false)
    // The printed book has a title of its own, out of sight.
    expect(wrapper.findAll('.app h1').map((title) => title.text())).toEqual([SCREENS.settings.title])
  })
  it.each(['today', 'month', 'year', 'tax'] as const)('is still the one title of %s', async (name) => {
    const { wrapper, bar } = await load(name)
    expect(bar().get('h1').text()).toBe(SCREENS[name].title)
    expect(wrapper.findAll('.app h1')).toHaveLength(1)
  })
})

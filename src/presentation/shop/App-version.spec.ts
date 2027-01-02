// @vitest-environment happy-dom
// S7: when the line about a new version comes up.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { APP } from './app.texts'

enableAutoUnmount(afterEach)
vi.mock('../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const LINE = APP.newVersion

const setVisibility = async (state: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state })
  Object.defineProperty(document, 'hidden', { configurable: true, value: state === 'hidden' })
  document.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
}
const comeBack = async () => {
  await setVisibility('hidden')
  await setVisibility('visible')
}

const load = async () => {
  localStorage.clear()
  vi.resetModules()
  const store = await import('../../composition/shop')
  const device = await import('../../composition/shop')
  const wrapper = mount((await import('./App.vue')).default, { attachTo: document.body })
  const shown = () => wrapper.text().includes(LINE)
  const tab = async (name: string) => {
    const found = wrapper.findAll('nav button').find((b) => b.text() === name)
    if (!found) throw new Error(`No tab "${name}"`)
    await found.trigger('click')
    await flushPromises()
  }
  const newVersion = async () => {
    device.newVersionReady.value = true
    await flushPromises()
  }
  return { store, wrapper, shown, tab, newVersion }
}

let app: Awaited<ReturnType<typeof load>>
beforeEach(async () => {
  app = await load()
})
afterEach(() => {
  vi.restoreAllMocks()
  Reflect.deleteProperty(document, 'visibilityState')
  Reflect.deleteProperty(document, 'hidden')
})

describe('S7 when it shows', () => {
  it('says there is a new version and that the book is whole', () => {
    expect(LINE).toBe('Ứng dụng có bản mới, sổ vẫn còn nguyên.')
  })
  const moments: [string, () => Promise<void>][] = [
    ['another tab is opened', () => app.tab('Năm')],
    ['the app comes back to the front', comeBack],
  ]
  it.each(moments)('waits until %s', async (_name, go) => {
    await app.newVersion()
    expect(app.shown()).toBe(false)
    await go()
    expect(app.shown()).toBe(true)
  })
  it.each(moments)('does not show without a new version when %s', async (_name, go) => {
    await go()
    expect(app.shown()).toBe(false)
  })
  it('does not show when a version arrives after the move, until the next one', async () => {
    await app.tab('Năm')
    await app.newVersion()
    expect(app.shown()).toBe(false)
    await app.tab('Hôm nay')
    expect(app.shown()).toBe(true)
  })
  it('does not show when the app only goes away, or the open tab is tapped again', async () => {
    await app.newVersion()
    await app.tab('Hôm nay')
    expect(app.shown()).toBe(false)
    await setVisibility('hidden')
    expect(app.shown()).toBe(false)
  })
  it('reloads the page with "Dùng bản mới"', async () => {
    const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {})
    await app.newVersion()
    await app.tab('Năm')
    expect(reload).not.toHaveBeenCalled()
    await app.wrapper
      .findAll('button')
      .find((b) => b.text() === 'Dùng bản mới')
      ?.trigger('click')
    expect(reload).toHaveBeenCalledTimes(1)
  })
})

describe('S7 while something is half typed', () => {
  it.each([
    ['today-amount', '250000', '0'],
    ['today-note', 'chị Tư', ''],
  ])('holds back for the Today draft (%s), until the move after it is emptied', async (id, text, none) => {
    await app.newVersion()
    await app.wrapper.get(`#${id}`).setValue(text)
    await comeBack()
    expect(app.shown()).toBe(false)
    await app.tab('Năm')
    expect(app.shown()).toBe(false)
    await app.tab('Hôm nay')
    expect(app.shown()).toBe(false)
    await app.wrapper.get(`#${id}`).setValue(none)
    await flushPromises()
    expect(app.shown()).toBe(false)
    await app.tab('Năm')
    expect(app.shown()).toBe(true)
  })
  it('holds back while the cursor is in a box, until the return after it has left', async () => {
    await app.newVersion()
    const box = app.wrapper.get<HTMLTextAreaElement>('textarea#today-note').element
    box.focus()
    await comeBack()
    expect(app.shown()).toBe(false)
    box.blur()
    await flushPromises()
    expect(app.shown()).toBe(false)
    await comeBack()
    expect(app.shown()).toBe(true)
  })
  it.each(['shop-name', 'owner-name', 'tax-code', 'address'])(
    'holds back for an unsaved %s, until the return after it is saved',
    async (id) => {
      await app.tab('Cài đặt')
      await app.newVersion()
      const box = app.wrapper.get(`#${id}`)
      await box.setValue('123')
      await comeBack()
      expect(app.shown()).toBe(false)
      const form = app.wrapper.findAll('form').find((f) => f.find(`#${id}`).exists())
      await form?.trigger('submit')
      await flushPromises()
      expect(app.shown()).toBe(false)
      await comeBack()
      expect(app.shown()).toBe(true)
    },
  )
  it('goes away when typing starts under it', async () => {
    await app.newVersion()
    await comeBack()
    expect(app.shown()).toBe(true)
    await app.wrapper.get('input#today-amount').setValue('250000')
    await flushPromises()
    expect(app.shown()).toBe(false)
  })
})

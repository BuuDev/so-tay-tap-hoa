// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepUpToDate } from './updates'

const setVisibility = (state: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state })
  Object.defineProperty(document, 'hidden', { configurable: true, value: state === 'hidden' })
  document.dispatchEvent(new Event('visibilitychange'))
}

const start = async (controlled: boolean, update = vi.fn(async () => {})) => {
  const registration = { update }
  const worker = Object.assign(new EventTarget(), {
    controller: controlled ? {} : null,
    register: vi.fn(async (_url: string) => registration),
    getRegistration: async () => registration,
    ready: Promise.resolve(registration),
  })
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker })
  const onNewVersion = vi.fn()
  keepUpToDate('./sw.js', onNewVersion)
  // Called while the page is still loading, as in the app.
  window.dispatchEvent(new Event('load'))
  await flushPromises()
  const changeController = () => {
    worker.controller = {}
    worker.dispatchEvent(new Event('controllerchange'))
  }
  return { worker, update, onNewVersion, changeController }
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'serviceWorker')
  Reflect.deleteProperty(document, 'visibilityState')
  Reflect.deleteProperty(document, 'hidden')
})

describe('R1 keepUpToDate', () => {
  it('registers the service worker at the given address', async () => {
    const { worker, onNewVersion } = await start(false)
    expect(worker.register).toHaveBeenCalledTimes(1)
    expect(worker.register.mock.calls[0]).toEqual(expect.arrayContaining(['./sw.js']))
    expect(onNewVersion).not.toHaveBeenCalled()
  })
  it('stays quiet on the first install and speaks from the second change on', async () => {
    const { onNewVersion, changeController } = await start(false)
    changeController()
    expect(onNewVersion).not.toHaveBeenCalled()
    changeController()
    expect(onNewVersion).toHaveBeenCalledTimes(1)
  })
  it('speaks at the first change when the page already had a controller', async () => {
    const { onNewVersion, changeController } = await start(true)
    changeController()
    expect(onNewVersion).toHaveBeenCalledTimes(1)
  })
  it('looks for a new version each time the page comes back, not when it goes away', async () => {
    const { update } = await start(true)
    update.mockClear()
    setVisibility('hidden')
    await flushPromises()
    expect(update).not.toHaveBeenCalled()
    setVisibility('visible')
    await flushPromises()
    expect(update).toHaveBeenCalledTimes(1)
    setVisibility('hidden')
    setVisibility('visible')
    await flushPromises()
    expect(update).toHaveBeenCalledTimes(2)
  })
  it('keeps a failed look to itself', async () => {
    const leaked = vi.fn()
    process.on('unhandledRejection', leaked)
    try {
      const { update } = await start(
        true,
        vi.fn(async () => Promise.reject(new Error('offline'))),
      )
      setVisibility('visible')
      // Unhandled rejections are reported after the microtasks are done.
      await new Promise((resolve) => setTimeout(resolve, 10))
      expect(update).toHaveBeenCalled()
      expect(leaked).not.toHaveBeenCalled()
    } finally {
      process.off('unhandledRejection', leaked)
    }
  })
})

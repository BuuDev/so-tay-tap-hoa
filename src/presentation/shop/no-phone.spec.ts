// @vitest-environment happy-dom
// An account without a phone number cannot be signed in to again: no part of the app may tell the person to,
// and each says what can be done instead.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { SyncStatus } from '../../composition/sync'
import { INSTALL_TEXTS } from './settings/installGuide.texts'
import { NOTICES } from './today/today.texts'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

const PHONE = '0912345678'
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

const SIGN_IN = /đăng nhập (bằng|lại|cùng)|hãy đăng nhập/i
/** "chưa đăng nhập lại được" says that it cannot be done, which is the opposite of asking for it. */
const asks = (text: string) => SIGN_IN.test(text.replace(/chưa đăng nhập lại được/gi, ''))
const WAY_OUT = /người quản trị|Sao lưu ra tệp/

const load = async (phone: string, status: SyncStatus) => {
  vi.resetModules()
  fake.sync = { account: ref({ id: 'u1', phone }), status: ref(status), pendingCount: ref(0) }
  const store = await import('../../composition/shop')
  store.commitEntries([{ id: 'a', date: store.today.value, amount: 100_000, method: 'cash', note: '' }], 'ok')
  const plain = (text: string) => text.replace(/\s+/g, ' ')
  const settings = async () => mount((await import('./settings/SettingsView.vue')).default, { attachTo: document.body })
  const invitationBox = async () => {
    const today = mount((await import('./today/TodayView.vue')).default, { attachTo: document.body })
    const { NoticeBar } = await import('../shared/components')
    return today.findAllComponents(NoticeBar).find((n) => n.text().includes(NOTICES.install))
  }
  return {
    store,
    invitationBox,
    backup: async () => plain((await settings()).get('#backup-part').text()),
    guide: async () => {
      const box = (await settings()).findAll('details').find((d) => d.text().includes(INSTALL_TEXTS.title))
      return plain(box?.text() ?? '')
    },
    invitation: async () => plain((await invitationBox())?.text() ?? ''),
  }
}

beforeEach(() => {
  localStorage.clear()
  for (const [name, value] of Object.entries({ userAgent: IPHONE, standalone: false, maxTouchPoints: 5 })) {
    Object.defineProperty(navigator, name, { configurable: true, value })
  }
  vi.stubGlobal('matchMedia', (media: string) => ({ matches: false, media }))
})
afterEach(() => {
  for (const name of ['userAgent', 'standalone', 'maxTouchPoints']) Reflect.deleteProperty(navigator, name)
  vi.unstubAllGlobals()
})

describe('an account without a phone number', () => {
  it('is told why to back up, not to sign in, once signed out', async () => {
    const text = await (await load('', 'signed-out')).backup()
    expect(asks(text)).toBe(false)
    expect(text).toMatch(/người quản trị/)
  })
  it.each<SyncStatus>(['synced', 'waiting', 'signed-out', 'locked'])(
    'reads how to take the book to the home screen without signing in: %s',
    async (status) => {
      const text = await (await load('', status)).guide()
      expect(text).not.toBe('')
      expect(asks(text)).toBe(false)
      expect(text).toMatch(WAY_OUT)
    },
  )
  it.each<SyncStatus>(['synced', 'waiting', 'signed-out', 'locked'])(
    'is invited to the home screen without being told to sign in: %s',
    async (status) => {
      const text = await (await load('', status)).invitation()
      expect(text).toContain(NOTICES.install)
      expect(asks(text)).toBe(false)
    },
  )
  // The guide, not the invitation, is where the way to take the book along is told.
  it.each<SyncStatus>(['synced', 'waiting', 'signed-out', 'locked'])(
    'can open that guide from the invitation: %s',
    async (status) => {
      const { store, invitationBox } = await load('', status)
      const button = (await invitationBox())?.findAll('button').find((b) => b.text() === NOTICES.installHow)
      await button?.trigger('click')
      await flushPromises()
      expect(store.view.value).toBe('settings')
    },
  )
})

describe('an account with a phone number keeps its words', () => {
  it('in the backup part', async () => {
    const text = await (await load(PHONE, 'signed-out')).backup()
    expect(text).toContain('Hãy đăng nhập lại, hoặc sao lưu ra tệp.')
  })
  it.each<[SyncStatus, string]>([
    ['synced', 'đăng nhập bằng cùng số điện thoại'],
    ['signed-out', 'Đăng nhập lại ở phần Tài khoản'],
  ])('in the guide to the home screen: %s', async (status, words) => {
    expect(await (await load(PHONE, status)).guide()).toContain(words)
  })
  it('in the invitation on Today', async () => {
    expect(await (await load(PHONE, 'synced')).invitation()).toContain(NOTICES.installSaved)
  })
})

// @vitest-environment happy-dom
// Going from Today to another day on the calendar, and the reminder to back the book up.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { SyncStatus } from '../../../composition/sync'
import { NOTICES } from './today.texts'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

const load = async ({
  status = null as SyncStatus | null,
  lastBackup = '',
  empty = false,
  phone = '0912345678',
} = {}) => {
  vi.resetModules()
  const account = status === null || status === 'none' ? null : { id: 'u1', phone }
  fake.sync = status === null ? null : { account: ref(account), status: ref(status), pendingCount: ref(0) }
  const store = await import('../../../composition/shop')
  if (!empty) store.commitEntries([{ id: 'a', date: '2026-03-10', amount: 100_000, method: 'cash', note: '' }], 'ok')
  store.updateSettings({ lastBackup })
  store.dismissToast()
  const wrapper = mount((await import('./TodayView.vue')).default, { attachTo: document.body })
  const press = async (name: string) => {
    const button = wrapper.findAll('button').find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}"`)
    await button.trigger('click')
    await flushPromises()
  }
  return { store, wrapper, press }
}

const NEVER = 'Nên sao lưu sổ'
const LONG_AGO = 'Đã lâu chưa sao lưu sổ'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('"Chọn ngày"', () => {
  const MODES = ['calendar', 'notebook'] as const

  it.each(MODES)('opens the calendar of this month when Month was last on %s', async (mode) => {
    const { store, press } = await load()
    store.monthMode.value = mode
    store.viewMonth.value = '2025-11'
    await press('Chọn ngày')
    expect(store.view.value).toBe('month')
    expect(store.monthMode.value).toBe('calendar')
    expect(store.viewMonth.value).toBe('2026-03')
    expect(store.toast.value).toMatchObject({ kind: 'ok', text: 'Chọn ngày cần ghi trên lịch.' })
    const month = mount((await import('../month/MonthView.vue')).default, { attachTo: document.body })
    expect(month.find('.calendar').exists()).toBe(true)
  })
})

describe('the notice once signed out', () => {
  const SIGN_IN = 'Đăng nhập lại'
  const names = (wrapper: Awaited<ReturnType<typeof load>>['wrapper']) => wrapper.findAll('button').map((b) => b.text())

  it('of an account without a phone number offers a backup, not signing in again', async () => {
    const { wrapper } = await load({ status: 'signed-out', phone: '' })
    expect(names(wrapper)).not.toContain(SIGN_IN)
    expect(names(wrapper)).toContain('Mở phần sao lưu')
    expect(wrapper.text()).toContain('người quản trị')
    expect(wrapper.text()).not.toMatch(
      /hãy đăng nhập lại|đăng nhập (bằng|lại) số|số điện thoại\s*[.,]\s*hãy đăng nhập/i,
    )
  })
  it('of an account with one offers signing in again, as before', async () => {
    const { wrapper } = await load({ status: 'signed-out' })
    expect(names(wrapper)).toContain(SIGN_IN)
    expect(names(wrapper)).not.toContain('Mở phần sao lưu')
    expect(wrapper.text()).toContain('Hãy đăng nhập lại')
  })
  it.each(['synced', 'syncing', 'waiting', 'locked'] as const)(
    'is not there while an account without a phone number is %s',
    async (status) => {
      const { wrapper } = await load({ status, phone: '' })
      expect(wrapper.text()).not.toContain('Máy này đã đăng xuất')
      expect(names(wrapper)).not.toContain('Mở phần sao lưu')
    },
  )
})

describe('the reminder to back up', () => {
  it('does not claim it has been long when there never was a backup', async () => {
    const { wrapper } = await load()
    expect(wrapper.text()).toContain(NEVER)
    expect(wrapper.text()).not.toContain('Đã lâu')
  })
  it.each(['2026-02-08', '2025-01-01'])('says it has been long since %s', async (lastBackup) => {
    const { wrapper } = await load({ lastBackup })
    expect(wrapper.text()).toContain(LONG_AGO)
    expect(wrapper.text()).not.toContain(NEVER)
  })
  it.each([
    ['the last backup is 29 days old', { lastBackup: '2026-02-09' }],
    ['the last backup is from today', { lastBackup: '2026-03-10' }],
    ['the book is empty', { empty: true }],
  ])('stays away when %s', async (_name, options) => {
    const { wrapper } = await load(options)
    expect(wrapper.text()).not.toContain(NEVER)
    expect(wrapper.text()).not.toContain(LONG_AGO)
  })
  it('is there when the app has accounts but this device has none', async () => {
    const { wrapper } = await load({ status: 'none' })
    expect(wrapper.text()).toContain(NEVER)
  })
  it.each(['synced', 'syncing', 'waiting', 'signed-out', 'locked'] as const)(
    'stays away on a device with an account: %s',
    async (status) => {
      for (const lastBackup of ['', '2025-01-01']) {
        const { wrapper } = await load({ status, lastBackup })
        expect(wrapper.text()).not.toContain(NEVER)
        expect(wrapper.text()).not.toContain(LONG_AGO)
        wrapper.unmount()
      }
    },
  )
  it('opens Settings', async () => {
    const { store, press } = await load()
    await press('Mở phần sao lưu')
    expect(store.view.value).toBe('settings')
  })
})

describe('signing in, offered next to a backup', () => {
  /** The words and the buttons of the reminder to back up; null when it is not there. */
  const reminder = (wrapper: Awaited<ReturnType<typeof load>>['wrapper'], title = NEVER) => {
    const box = wrapper.findAll('.base-notice').find((n) => n.text().includes(title))
    return box ? { text: box.text(), buttons: box.findAll('button').map((b) => b.text()) } : null
  }

  it.each([
    ['there never was a backup', NEVER, ''],
    ['the last backup is old', LONG_AGO, '2025-01-01'],
  ])('comes after the backup when %s', async (_name, title, lastBackup) => {
    const { wrapper } = await load({ status: 'none', lastBackup })
    const box = reminder(wrapper, title)
    expect(box?.text).toContain(NOTICES.backupSignIn)
    expect(box?.buttons).toEqual([NOTICES.backupOpen, NOTICES.signIn])
  })
  it('opens the sign-in screen', async () => {
    const { store, press } = await load({ status: 'none' })
    await press(NOTICES.signIn)
    expect(store.view.value).toBe('signin')
  })
  it('is left out of an app without accounts', async () => {
    const { wrapper } = await load({ status: null })
    const box = reminder(wrapper)
    expect(box?.buttons).toEqual([NOTICES.backupOpen])
    expect(box?.text).not.toMatch(/đăng nhập|tài khoản/i)
  })
  it.each(['synced', 'syncing', 'waiting'] as const)('is not there once signed in: %s', async (status) => {
    const { wrapper } = await load({ status })
    expect(reminder(wrapper)).toBeNull()
    expect(wrapper.text()).not.toContain(NOTICES.backupSignIn)
    expect(wrapper.findAll('button').map((b) => b.text())).not.toContain(NOTICES.signIn)
  })
})

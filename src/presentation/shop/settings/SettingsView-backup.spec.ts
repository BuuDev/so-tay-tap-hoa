// @vitest-environment happy-dom
// Where the backup part sits on the Settings screen, and how loud it is, depending on the account.
import { enableAutoUnmount, mount, type DOMWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { SyncStatus } from '../../../composition/sync'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

const load = async (status: SyncStatus | null) => {
  vi.resetModules()
  const account = status === null || status === 'none' ? null : { id: 'u1', phone: '0912345678' }
  fake.sync = status === null ? null : { account: ref(account), status: ref(status), pendingCount: ref(0) }
  const store = await import('../../../composition/shop')
  store.commitEntries([{ id: 'a', date: store.today.value, amount: 100_000, method: 'cash', note: '' }], 'ok')
  const wrapper = mount((await import('./SettingsView.vue')).default, { attachTo: document.body })
  const cards = wrapper.findAll('.base-card, details')
  const titled = (title: string) => cards.findIndex((c) => c.find('.title, .card-title').text() === title)
  const at = titled('Sao lưu và khôi phục sổ')
  const card = cards[at] as DOMWrapper<Element>
  const button = card.findAll('button').find((b) => b.text() === 'Sao lưu ra tệp')
  return { wrapper, cards, titled, at, card, button }
}

beforeEach(() => localStorage.clear())

describe('the backup part while the account keeps the book', () => {
  it.each(['synced', 'syncing', 'waiting'] as const)('is folded, last, without a large button: %s', async (status) => {
    const { wrapper, cards, at, card, button } = await load(status)
    expect(wrapper.text().split('Sao lưu và khôi phục sổ')).toHaveLength(2)
    expect(at).toBe(cards.length - 1)
    expect(card.element.tagName).toBe('DETAILS')
    expect(card.attributes('open')).toBeUndefined()
    expect(card.find('summary').text()).toBe('Sao lưu và khôi phục sổ Bấm để mở')
    expect(button?.exists()).toBe(true)
    expect(card.findAll('.primary, .lg')).toHaveLength(0)
  })
})

describe('the backup part while only this device keeps the book', () => {
  const STATES = [null, 'none', 'signed-out', 'locked'] as const

  it.each(STATES)('is open, in its place, with a large button: %s', async (status) => {
    const { wrapper, titled, at, card, button } = await load(status)
    expect(wrapper.text().split('Sao lưu và khôi phục sổ')).toHaveLength(2)
    expect(card.element.tagName).not.toBe('DETAILS')
    expect(card.element.closest('details')).toBeNull()
    expect(button?.classes()).toEqual(expect.arrayContaining(['primary', 'lg']))
    expect(at).toBe(titled('Nhắc ghi sổ mỗi ngày') + 1)
    expect(at).toBeLessThan(titled('Thông tin cửa hàng'))
  })
})

describe('the box that used to close the Settings screen', () => {
  it.each([null, 'none', 'synced', 'waiting', 'signed-out', 'locked'] as const)('is gone: %s', async (status) => {
    const { wrapper } = await load(status)
    expect(wrapper.findAll('.base-notice')).toHaveLength(0)
  })
})

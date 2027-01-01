// @vitest-environment happy-dom
// The order of the Settings screen, and the parts that start folded.
import { enableAutoUnmount, mount } from '@vue/test-utils'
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

const load = async (status: SyncStatus) => {
  vi.resetModules()
  const account = status === 'none' ? null : { id: 'u1', phone: '0912345678' }
  fake.sync = { account: ref(account), status: ref(status), pendingCount: ref(0) }
  const wrapper = mount((await import('./SettingsView.vue')).default, { attachTo: document.body })
  const cards = wrapper
    .findAll('.base-card, details')
    .filter((c) => !c.element.parentElement?.closest('.base-card, details'))
  return { cards, titles: cards.map((card) => card.find('.title, .card-title').text()) }
}

beforeEach(() => localStorage.clear())

const STATES = ['none', 'synced', 'waiting', 'signed-out', 'locked'] as const

describe('the Settings screen', () => {
  it.each(STATES)('starts with the account: %s', async (status) => {
    const { titles } = await load(status)
    expect(titles.length).toBeGreaterThan(4)
    expect(titles[0]).toContain('Tài khoản')
  })
  it.each(['Thêm ứng dụng vào màn hình chính', 'Mức thuế (chỉ sửa khi luật đổi)'])(
    'keeps "%s" folded',
    async (title) => {
      const { cards, titles } = await load('none')
      const card = cards[titles.indexOf(title)]
      expect(card?.element.tagName).toBe('DETAILS')
      expect((card?.element as HTMLDetailsElement).open).toBe(false)
    },
  )
})

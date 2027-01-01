// @vitest-environment happy-dom
// What is not on the account yet, the order of the screen on a phone, and the sum of the day.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { SyncStatus } from '../../../composition/sync'
import type { Entry } from '../../../domain/revenue'
import { SIGNED_OUT } from '../shared/signedOut.texts'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

const MARCH = new Date(2026, 2, 10, 12)
const load = async ({
  status = null as SyncStatus | null,
  waiting = 0,
  amounts = [] as number[],
  now = MARCH,
} = {}) => {
  vi.setSystemTime(now)
  vi.resetModules()
  const live = { status: ref(status), pendingCount: ref(waiting) }
  fake.sync = status === null ? null : { account: ref({ id: 'u1', phone: '0912345678' }), ...live }
  const store = await import('../../../composition/shop')
  const date = store.today.value
  const entries = amounts.map((amount, i): Entry => ({ id: `e${i}`, date, amount, method: 'cash', note: '' }))
  store.commitEntries(entries, 'ok')
  store.dismissToast()
  const wrapper = mount((await import('./TodayView.vue')).default, { attachTo: document.body })
  return { wrapper, live }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('changes the account does not have yet', () => {
  const STUCK = 'chưa lưu trữ trên tài khoản'

  it.each([1, 3])('are counted (%i), and said to be safe on this device', async (waiting) => {
    const { wrapper } = await load({ status: 'waiting', waiting })
    const notice = wrapper.findAll('.base-notice').filter((n) => n.text().includes(STUCK))
    expect(notice).toHaveLength(1)
    expect(notice[0]?.text()).toContain(`Còn ${waiting} thay đổi chưa lưu trữ trên tài khoản`)
    expect(notice[0]?.text()).toContain('Sổ vẫn còn trên máy này')
    expect(notice[0]?.text()).not.toContain('sẽ tự thử lại')
  })
  it.each<[string, SyncStatus | null, number]>([
    ['they are on their way', 'syncing', 3],
    ['the account has everything', 'synced', 0],
    ['nothing waits, though the account could not be reached', 'waiting', 0],
    ['the app has no accounts', null, 0],
  ])('are not mentioned when %s', async (_name, status, waiting) => {
    const { wrapper } = await load({ status, waiting })
    expect(wrapper.text()).not.toContain(STUCK)
  })
  it('are no longer mentioned once they are sent', async () => {
    const { wrapper, live } = await load({ status: 'waiting', waiting: 2 })
    expect(wrapper.text()).toContain(STUCK)
    Object.assign(live.status, { value: 'synced' })
    Object.assign(live.pendingCount, { value: 0 })
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).not.toContain(STUCK)
  })
})

describe('the order of the screen', () => {
  it('has the reminder to report revenue after the card that writes the money down', async () => {
    const { wrapper } = await load({ now: new Date(2026, 0, 10, 12) })
    const reminder = wrapper.findAll('.base-notice').find((n) => n.text().includes('ngày để báo doanh thu năm 2025'))
    const write = wrapper.findAll('button').find((b) => b.text() === 'Ghi vào sổ')
    expect(reminder && write).toBeTruthy()
    const order = write!.element.compareDocumentPosition(reminder!.element)
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  it('has "Máy này đã đăng xuất" right after that card, before the reminder to report revenue', async () => {
    const { wrapper } = await load({ status: 'signed-out', now: new Date(2026, 0, 10, 12) })
    const notices = wrapper.findAll('.base-notice')
    const signedOut = notices.find((n) => n.text().includes(SIGNED_OUT))
    const reminder = notices.find((n) => n.text().includes('ngày để báo doanh thu năm 2025'))
    if (!signedOut || !reminder) throw new Error('One of the two notices is missing')
    expect(wrapper.get('#today-form').element.nextElementSibling).toBe(signedOut.element)
    const order = signedOut.element.compareDocumentPosition(reminder.element)
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe('the sum of the day', () => {
  /** The figures in the card of what was written today. */
  const figures = (wrapper: Awaited<ReturnType<typeof load>>['wrapper']) => {
    const card = wrapper
      .findAll('h2, h3')
      .find((h) => h.text() === 'Đã ghi hôm nay')
      ?.element.closest('.base-card')
    return (card?.textContent ?? '').match(/\d[\d.]*(?=\s*đ)/g) ?? []
  }

  it('is not shown for a single entry, which would only say the same twice', async () => {
    expect(figures((await load({ amounts: [150_000] })).wrapper)).toEqual(['150.000'])
  })
  it.each([
    [[150_000, 200_000], '350.000'],
    [[100_000, 200_000, 300_000], '600.000'],
  ])('is shown for %j', async (amounts, sum) => {
    const shown = figures((await load({ amounts })).wrapper)
    expect(shown).toHaveLength(amounts.length + 1)
    expect(shown).toContain(sum)
  })
  it('is not shown for a day with nothing in it', async () => {
    expect(figures((await load()).wrapper)).toEqual([])
  })
})

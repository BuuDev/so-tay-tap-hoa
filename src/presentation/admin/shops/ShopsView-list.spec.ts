// @vitest-environment happy-dom
// Finding and sorting shops, and how much room they take.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAdmin } from '../../../application/admin/shops'
import type { AdminGateway } from '../../../application/ports'
import type { ShopList, ShopSummary } from '../../../domain/account/shops'
import ShopsView from './ShopsView.vue'

enableAutoUnmount(afterEach)

const shop = (id: string, over: Partial<ShopSummary> = {}): ShopSummary => ({
  id,
  phone: '',
  mismatch: false,
  shopName: '',
  createdAt: '2026-01-01T00:00:00Z',
  lastSignInAt: null,
  locked: false,
  entryCount: 0,
  lineCount: 0,
  noteBytes: 0,
  lastSyncedAt: null,
  ...over,
})
// In an order that no column sorts into.
const MINH = shop('minh0000', {
  phone: '0933333333',
  shopName: 'Minh',
  createdAt: '2026-02-01T00:00:00Z',
  lastSignInAt: '2026-05-01T00:00:00Z',
  lastSyncedAt: '2026-05-02T00:00:00Z',
  entryCount: 900,
  locked: true,
})
const NEW = shop('new00000', { createdAt: '2026-04-01T00:00:00Z', entryCount: null })
const DAO = shop('dao00000', {
  phone: '0911111111',
  shopName: 'Cô Đào',
  createdAt: '2026-01-01T00:00:00Z',
  lastSignInAt: '2026-04-01T00:00:00Z',
  lastSyncedAt: '2026-04-02T00:00:00Z',
  entryCount: 1000,
})
const AN = shop('an000000', {
  phone: '0922222222',
  shopName: 'An',
  createdAt: '2026-03-01T00:00:00Z',
  lastSignInAt: '2026-06-01T00:00:00Z',
  lastSyncedAt: '2026-06-02T00:00:00Z',
  entryCount: 20,
})
const SHOPS = [MINH, NEW, DAO, AN]
const NAMES: Record<string, string> = { Minh: 'minh', 'Cô Đào': 'dao', An: 'an', 'Chưa đặt tên': 'new' }

const load = async (shops: ShopSummary[], over: Partial<ShopList> = {}) => {
  const gateway = {
    current: vi.fn(async () => 'qt@example.com'),
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    listShops: vi.fn(async () => ({
      shops,
      limits: { lines: 30_000, noteBytes: 5_242_880 },
      usage: null,
      incomplete: false,
      statsFailed: false,
      ...over,
    })),
    createShop: vi.fn(async (phone: string) => phone),
    resetPassword: vi.fn(async () => {}),
    setLocked: vi.fn(async () => {}),
    changePhone: vi.fn(async (_id: string, phone: string) => phone),
    deleteShop: vi.fn(async () => {}),
    changePassword: vi.fn(async () => 'ok' as const),
  } satisfies AdminGateway
  const admin = createAdmin(gateway)
  await admin.start()
  const wrapper = mount(ShopsView, { props: { admin, whenSignedOut: () => {} }, attachTo: document.body })
  const rows = () =>
    wrapper.findAll('tbody tr').map((tr) => tr.findAll('td').map((td) => td.text().replace(/\s+/g, ' ')))
  const order = () =>
    rows()
      .map((cells) => NAMES[cells[1] ?? ''] ?? cells[1])
      .join(' ')
  const search = (text: string) => wrapper.get('#shop-search').setValue(text)
  const header = (column: string) => {
    const th = wrapper.findAll('th').find((h) => h.text() === column)
    if (!th) throw new Error(`No column "${column}"`)
    return th
  }
  const sortBy = (column: string) => header(column).get('button').trigger('click')
  const count = () => wrapper.get('[role="status"].count').text()
  /** Opens what can be done to the shop in that row, and gives the dialog it is in. */
  const openActions = async (row = 0) => {
    await wrapper
      .findAll('tbody tr')
      [row]?.findAll('button')
      .find((b) => b.text() === 'Thao tác')
      ?.trigger('click')
    await flushPromises()
    return wrapper.get('dialog[open]')
  }
  return { gateway, wrapper, rows, order, search, header, sortBy, count, openActions }
}

describe('finding a shop', () => {
  it('has a labelled box and shows everything, counted, to begin with', async () => {
    const { wrapper, order, count } = await load(SHOPS)
    expect(wrapper.get('label[for="shop-search"]').text()).toBe('Tìm theo số điện thoại hoặc tên cửa hàng')
    expect(wrapper.text()).toContain('Chỉ hiện tài khoản đang khoá')
    expect(order()).toBe('minh new dao an')
    expect(count()).toContain('4 / 4')
  })
  it.each([
    ['co dao', 'dao'],
    ['CÔ ĐÀO', 'dao'],
    ['0922', 'an'],
    ['3333', 'minh'],
  ])('narrows the list for %j, and gives it all back when cleared', async (query, found) => {
    const { order, search, count } = await load(SHOPS)
    await search(query)
    expect(order()).toBe(found)
    expect(count()).toContain('1 / 4')
    await search('')
    expect(order()).toBe('minh new dao an')
    expect(count()).toContain('4 / 4')
  })
  it('says so when nothing fits', async () => {
    const { wrapper, rows, search, count } = await load(SHOPS)
    await search('khong co ai')
    expect(rows()).toEqual([])
    expect(wrapper.text()).toContain('Không có cửa hàng nào khớp.')
    expect(count()).toContain('0 / 4')
  })
  it('shows only locked accounts when asked, together with the search', async () => {
    const { wrapper, order, search, count } = await load(SHOPS)
    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(order()).toBe('minh')
    expect(count()).toContain('1 / 4')
    await search('dao')
    expect(order()).toBe('')
    await wrapper.get('input[type="checkbox"]').setValue(false)
    expect(order()).toBe('dao')
  })
})

describe('sorting the shops', () => {
  const sorted = (wrapper: Awaited<ReturnType<typeof load>>['wrapper']) =>
    wrapper.findAll('th').flatMap((th) => {
      const way = th.attributes('aria-sort')
      return way === undefined || way === 'none' ? [] : [`${th.text()}: ${way}`]
    })

  it('keeps the order it was given until a heading is pressed', async () => {
    const { wrapper, order } = await load(SHOPS)
    expect(order()).toBe('minh new dao an')
    expect(sorted(wrapper)).toEqual([])
  })
  // The shop with nothing in a column stands last whichever way it goes.
  it.each([
    ['Số điện thoại', 'dao an minh new', 'minh an dao new'],
    ['Tên cửa hàng', 'an dao minh new', 'minh dao an new'],
    ['Ngày tạo', 'dao minh an new', 'new an minh dao'],
    ['Đăng nhập gần nhất', 'dao minh an new', 'an minh dao new'],
    ['Lưu trữ gần nhất', 'dao minh an new', 'an minh dao new'],
    ['Số khoản', 'an minh dao new', 'dao minh an new'],
  ])('by %s, and back again, saying which way', async (column, ascending, descending) => {
    const { wrapper, order, header, sortBy } = await load(SHOPS)
    const seen: string[] = []
    for (let press = 0; press < 2; press++) {
      await sortBy(column)
      const way = header(column).attributes('aria-sort') ?? ''
      seen.push(way)
      expect(sorted(wrapper)).toEqual([`${column}: ${way}`])
      expect(order()).toBe(way === 'ascending' ? ascending : descending)
    }
    expect(seen.sort()).toEqual(['ascending', 'descending'])
  })
  it('marks only the column pressed last', async () => {
    const { wrapper, header, sortBy } = await load(SHOPS)
    await sortBy('Tên cửa hàng')
    await sortBy('Số khoản')
    expect(sorted(wrapper)).toEqual([`Số khoản: ${header('Số khoản').attributes('aria-sort')}`])
  })
  it('names each button after its column', async () => {
    const { header } = await load(SHOPS)
    expect(header('Ngày tạo').get('button').attributes('aria-label')).toBe('Sắp xếp theo Ngày tạo')
  })
  it('sorts what was found', async () => {
    const { order, search, sortBy, header } = await load(SHOPS)
    await search('09')
    await sortBy('Số điện thoại')
    expect(order()).toBe(
      header('Số điện thoại').attributes('aria-sort') === 'ascending' ? 'dao an minh' : 'minh an dao',
    )
  })
})

describe('the room a shop takes', () => {
  const ROOM = 7

  it('shows the lines in the table, and both figures in full behind "Thao tác"', async () => {
    const { rows, openActions } = await load([shop('a', { lineCount: 2_588, noteBytes: 314_573 })])
    expect(rows()[0]?.[ROOM]).toBe('2.588 / 30.000 dòng')
    const actions = (await openActions()).text().replace(/\s+/g, ' ')
    expect(actions).toContain('2.588 / 30.000 dòng')
    expect(actions).toContain('Ghi chú: 0,3 / 5 MB')
  })
  it.each([
    [4_194_303, false],
    [4_194_304, true],
    [5_242_880, true],
  ])('with %i bytes of notes, says so in the table: %s', async (noteBytes, shown) => {
    const { rows } = await load([shop('a', { noteBytes })])
    expect(rows()[0]?.[ROOM]?.includes('Ghi chú')).toBe(shown)
  })
  it.each([
    [0, 0, 0],
    [23_970, 0, 0],
    [23_999, 0, 0],
    [24_000, 0, 1],
    [30_000, 0, 1],
    [0, 4_194_303, 0],
    [0, 4_194_304, 1],
    [0, 5_242_880, 1],
    [24_000, 5_242_880, 2],
  ])('%i lines and %i bytes of notes: %i warnings', async (lineCount, noteBytes, warnings) => {
    const { wrapper } = await load([shop('a', { lineCount, noteBytes })])
    expect(wrapper.findAll('tbody td')[ROOM]?.findAll('.base-badge.warning')).toHaveLength(warnings)
  })
  it('shows the room all shops share only when it is known', async () => {
    const known = await load([shop('a')], { usage: { bytes: 41_943_040, limitBytes: 524_288_000 } })
    expect(known.wrapper.text()).toContain('Dung lượng chung: 40 / 500 MB')
    expect((await load([shop('a')])).wrapper.text()).not.toContain('Dung lượng chung')
  })
  it('says so when the figures could not be read, and the list still works', async () => {
    const unread = { shopName: '', entryCount: null, lineCount: null, noteBytes: null, lastSyncedAt: null }
    const { wrapper, gateway, rows, search, openActions } = await load(
      [shop('a', { phone: '0911111111', ...unread }), shop('b', { phone: '0922222222', ...unread })],
      { statsFailed: true },
    )
    expect(wrapper.text()).toContain('Chưa tải được tên cửa hàng, số khoản và lần lưu trữ gần nhất.')
    expect(rows()).toHaveLength(2)
    await search('0922')
    expect(rows().map((cells) => cells[0])).toEqual(['0922222222'])
    await (
      await openActions()
    )
      .findAll('button')
      .find((b) => b.text() === 'Khoá')
      ?.trigger('click')
    await wrapper.get('dialog form').trigger('submit')
    await flushPromises()
    expect(gateway.setLocked).toHaveBeenCalledExactlyOnceWith('b', true)
  })
})

describe('money', () => {
  it('is never shown, even if the server were to send some', async () => {
    const leaking = { ...DAO, total: 987_654_321, revenue: 987_654_321 }
    const { wrapper } = await load([leaking])
    expect(wrapper.text().replace(/\D/g, '')).not.toContain('987654321')
    expect(wrapper.text().normalize('NFC')).not.toMatch(/doanh thu|tiền|\d\s*(đ|₫|đồng)(?![\p{L}])/iu)
  })
})

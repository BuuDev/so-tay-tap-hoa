import { describe, expect, it } from 'vitest'
import { filterShops, isNearlyFull, sortShops, type ShopSortKey } from './shopList'
import type { ShopSummary } from './shops'

const shop = (id: string, over: Partial<ShopSummary> = {}): ShopSummary => ({
  id,
  phone: '',
  mismatch: false,
  shopName: '',
  createdAt: '2026-01-01T00:00:00.000Z',
  lastSignInAt: null,
  locked: false,
  entryCount: 0,
  lineCount: 0,
  noteBytes: 0,
  lastSyncedAt: null,
  ...over,
})
const ids = (shops: readonly ShopSummary[]) => shops.map((s) => s.id).join(' ')

describe('finding shops', () => {
  const SHOPS = [
    shop('dao', { shopName: 'Tạp hoá Cô Đào', phone: '0912345678' }),
    shop('ba', { shopName: 'Quán Bà Tư', phone: '0987000111', locked: true }),
    shop('nameless', { phone: '0355512345' }),
    shop('phoneless', { shopName: 'Đại lý Dũng', locked: true }),
  ]
  const find = (query: string, onlyLocked = false) => ids(filterShops(SHOPS, { query, onlyLocked }))

  it.each(['', '   '])('gives every shop, in order, for the blank search %j', (query) => {
    expect(filterShops(SHOPS, { query, onlyLocked: false })).toEqual(SHOPS)
  })
  it.each([
    ['Cô Đào', 'dao'],
    ['co dao', 'dao'],
    ['CÔ ĐÀO', 'dao'],
    ['đao', 'dao'],
    ['tap hoa', 'dao'],
    ['Cô Đào'.normalize('NFD'), 'dao'],
    ['dai ly dung', 'phoneless'],
    ['ba tu', 'ba'],
    ['khong co', ''],
  ])('finds by the name %j: %s', (query, expected) => {
    expect(find(query)).toBe(expected)
  })
  it('finds a name stored with separate accents', () => {
    const apart = [shop('x', { shopName: 'Cô Đào'.normalize('NFD') })]
    expect(ids(filterShops(apart, { query: 'cô đào', onlyLocked: false }))).toBe('x')
  })
  it.each([
    ['0912345678', 'dao'],
    ['0912', 'dao'],
    ['5678', 'dao'],
    ['000', 'ba'],
    ['345', 'dao nameless'],
    ['+84912345678', 'dao'],
    ['84912345678', 'dao'],
    ['+84912', 'dao'],
    ['84912', 'dao'],
    ['+84 987', 'ba'],
    ['0999', ''],
    ['+84999', ''],
  ])('finds by the phone number %j: %s', (query, expected) => {
    expect(find(query)).toBe(expected)
  })
  it.each([
    ['', 'ba phoneless'],
    ['dung', 'phoneless'],
    ['0987', 'ba'],
    ['co dao', ''],
  ])('with only locked shops, %j finds: %s', (query, expected) => {
    expect(find(query, true)).toBe(expected)
  })
  it('finds nothing among no shops', () => {
    expect(filterShops([], { query: 'a', onlyLocked: false })).toEqual([])
  })
})

describe('sorting shops', () => {
  // 'none' has nothing to sort by in any of these, and stands first to begin with.
  const CASES: [ShopSortKey, ShopSummary[]][] = [
    ['phone', [shop('none'), shop('2', { phone: '0922222222' }), shop('1', { phone: '0911111111' })]],
    ['shopName', [shop('none'), shop('2', { shopName: 'Bình' }), shop('1', { shopName: 'An' })]],
    [
      'lastSyncedAt',
      [
        shop('none'),
        shop('2', { lastSyncedAt: '2026-05-01T00:00:00.000Z' }),
        shop('1', { lastSyncedAt: '2026-04-30T00:00:00.000Z' }),
      ],
    ],
    [
      'lastSignInAt',
      [
        shop('none'),
        shop('2', { lastSignInAt: '2026-05-01T00:00:00.000Z' }),
        shop('1', { lastSignInAt: '2026-04-30T00:00:00.000Z' }),
      ],
    ],
    ['entryCount', [shop('none', { entryCount: null }), shop('2', { entryCount: 10 }), shop('1', { entryCount: 9 })]],
  ]

  it.each(CASES)('by %s puts a shop with nothing there last either way', (key, shops) => {
    expect(ids(sortShops(shops, key, 'asc'))).toBe('1 2 none')
    expect(ids(sortShops(shops, key, 'desc'))).toBe('2 1 none')
  })
  it('by createdAt goes from oldest to newest, or back', () => {
    const shops = [shop('2', { createdAt: '2026-02-01T00:00:00.000Z' }), shop('1')]
    expect(ids(sortShops(shops, 'createdAt', 'asc'))).toBe('1 2')
    expect(ids(sortShops(shops, 'createdAt', 'desc'))).toBe('2 1')
  })
  it('counts 0 lines as a number, not as nothing', () => {
    const shops = [shop('none', { entryCount: null }), shop('five', { entryCount: 5 }), shop('zero')]
    expect(ids(sortShops(shops, 'entryCount', 'asc'))).toBe('zero five none')
    expect(ids(sortShops(shops, 'entryCount', 'desc'))).toBe('five zero none')
  })
  it.each(['asc', 'desc'] as const)('keeps the order of equal shops, and of empty ones, going %s', (direction) => {
    const shops = [
      shop('n1', { entryCount: null }),
      shop('a', { entryCount: 3 }),
      shop('b', { entryCount: 3 }),
      shop('n2', { entryCount: null }),
      shop('c', { entryCount: 3 }),
    ]
    expect(ids(sortShops(shops, 'entryCount', direction))).toBe('a b c n1 n2')
  })
  it('leaves the given list as it was', () => {
    const shops = Object.freeze([shop('2', { phone: '0922222222' }), shop('1', { phone: '0911111111' })])
    expect(sortShops(shops, 'phone', 'asc')).not.toBe(shops)
    expect(ids(shops)).toBe('2 1')
  })
})

describe('nearly full', () => {
  it.each([
    [0, 1000, false],
    [799, 1000, false],
    [800, 1000, true],
    [1000, 1000, true],
    [1001, 1000, true],
    [23_999, 30_000, false],
    [24_000, 30_000, true],
    [30_000, 30_000, true],
    [4_194_303, 5_242_880, false],
    [4_194_304, 5_242_880, true],
    [5_242_880, 5_242_880, true],
  ])('%i of %i: %s', (used, limit, expected) => {
    expect(isNearlyFull(used, limit)).toBe(expected)
  })
})

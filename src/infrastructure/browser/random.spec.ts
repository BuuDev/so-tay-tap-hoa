// Random numbers become passwords, so a number that could not be drawn must never be made up.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BrowserRandom } from './random'

afterEach(() => vi.unstubAllGlobals())

const refuse = () => {
  throw new Error('no entropy')
}

describe('BrowserRandom', () => {
  it.each([1, 2, 10, 1000])('draws whole numbers from 0 up to but not including %i', (limit) => {
    const random = new BrowserRandom()
    for (let draw = 0; draw < 200; draw++) {
      const number = random.below(limit)
      expect(Number.isInteger(number)).toBe(true)
      expect(number).toBeGreaterThanOrEqual(0)
      expect(number).toBeLessThan(limit)
    }
  })
  it('accepts a drawn 0 as a number like any other', () => {
    vi.stubGlobal('crypto', { getRandomValues: (into: Uint32Array) => into.fill(0) })
    expect(new BrowserRandom().below(10)).toBe(0)
  })
  it.each([
    ['the browser refuses', { getRandomValues: refuse }],
    ['the browser gives nothing', { getRandomValues: () => new Uint32Array(0) }],
    ['the browser has no such thing', undefined],
  ])('throws instead of giving a stand-in number when %s', (_name, crypto) => {
    vi.stubGlobal('crypto', crypto)
    expect(() => new BrowserRandom().below(10)).toThrow()
  })
  it.each([
    ['refuses', { randomUUID: refuse }],
    ['has no such thing', undefined],
  ])('throws instead of giving a stand-in id when the browser %s', (_name, crypto) => {
    vi.stubGlobal('crypto', crypto)
    expect(() => new BrowserRandom().newId()).toThrow()
  })
  it('gives a new id every time', () => {
    const random = new BrowserRandom()
    expect(new Set(Array.from({ length: 50 }, () => random.newId())).size).toBe(50)
  })
})

// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { scrollMotion } from './scrollMotion'

afterEach(() => vi.restoreAllMocks())

const asks = (reduced: boolean) =>
  vi
    .spyOn(window, 'matchMedia')
    .mockImplementation(
      (query) => ({ matches: reduced && /prefers-reduced-motion:\s*reduce/.test(query) }) as MediaQueryList,
    )

describe('scrollMotion', () => {
  it('goes there at once for whoever asked for less motion', () => {
    asks(true)
    expect(scrollMotion()).toBe('auto')
  })
  it('glides there for everyone else, asking anew each time', () => {
    asks(false)
    expect(scrollMotion()).toBe('smooth')
    asks(true)
    expect(scrollMotion()).toBe('auto')
  })

  describe('to a part of the page', () => {
    const SCREEN = 800
    const partAt = (top: number) => {
      vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(SCREEN)
      const part = document.createElement('div')
      vi.spyOn(part, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, top, 300, 200))
      return part
    }

    it.each([0, 300, SCREEN, -300, -SCREEN])('glides when it is no more than a screen away: %i', (top) => {
      asks(false)
      expect(scrollMotion(partAt(top))).toBe('smooth')
    })
    it.each([SCREEN + 1, 5000, -SCREEN - 1, -5000])('goes at once when it is further: %i', (top) => {
      asks(false)
      expect(scrollMotion(partAt(top))).toBe('auto')
    })
    it.each([0, 300, -300, 5000, -5000])('goes at once for whoever asked for less motion: %i', (top) => {
      asks(true)
      expect(scrollMotion(partAt(top))).toBe('auto')
    })
  })
})

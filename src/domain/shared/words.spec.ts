import { describe, expect, it } from 'vitest'
import { readNumber, readVnd, shortVnd } from './words'

describe('AC-A readNumber', () => {
  it.each([
    [0, 'không'],
    [4, 'bốn'],
    [10, 'mười'],
    [11, 'mười một'],
    [15, 'mười lăm'],
    [21, 'hai mươi mốt'],
    [24, 'hai mươi bốn'],
    [25, 'hai mươi lăm'],
    [105, 'một trăm lẻ năm'],
    [110, 'một trăm mười'],
    [1000, 'một nghìn'],
    [1005, 'một nghìn không trăm lẻ năm'],
    [1_250_000, 'một triệu hai trăm năm mươi nghìn'],
    [1_000_000_000, 'một tỷ'],
    [1_200_000_000, 'một tỷ hai trăm triệu'],
    [2_000_000_005, 'hai tỷ không trăm lẻ năm'],
  ])('reads %d', (value, words) => {
    expect(readNumber(value)).toBe(words)
  })

  it.each([-1, -1_000_000, 1.5, 0.1, Number.MAX_SAFE_INTEGER + 1, Number.NaN, Number.POSITIVE_INFINITY])(
    'returns an empty string for %d',
    (value) => {
      expect(readNumber(value)).toBe('')
    },
  )
})

describe('AC-A readVnd', () => {
  it('capitalises and adds "đồng"', () => {
    expect(readVnd(1_250_000)).toBe('Một triệu hai trăm năm mươi nghìn đồng')
  })
  it('reads zero', () => {
    expect(readVnd(0)).toBe('Không đồng')
  })
  it.each([-5, 2.5, Number.MAX_SAFE_INTEGER + 1, Number.NaN])('returns an empty string for %d', (value) => {
    expect(readVnd(value)).toBe('')
  })
})

describe('AC-A shortVnd', () => {
  it.each([
    [500, '500 đ'],
    [950_000, '950 nghìn'],
    [1_250_000, '1,25 triệu'],
    [15_500_000, '15,5 triệu'],
    [1_200_000_000, '1,2 tỷ'],
  ])('shortens %d', (value, text) => {
    expect(shortVnd(value)).toBe(text)
  })
})

// The questions asked before typed amounts are thrown away.
import { beforeEach, describe, expect, it, vi } from 'vitest'

const ask = vi.hoisted(() => vi.fn())
vi.mock('../../../composition/shop', () => ({ ask }))
const { mayDrop, mayDropEdit } = await import('./unfinished')

beforeEach(() => ask.mockReset().mockResolvedValue(true))

describe('dropping an amount not written yet', () => {
  it('asks in the words for a new amount', async () => {
    await mayDrop([1_250_000])
    expect(ask).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        title: 'Số này chưa ghi vào sổ',
        text: 'Vừa gõ 1.250.000 đ nhưng chưa bấm "Ghi vào sổ". Đóng lại thì số này mất.',
        yes: 'Bỏ số này',
        no: 'Quay lại',
      }),
    )
  })
  it('asks nothing when nothing is typed', async () => {
    expect(await mayDrop([])).toBe(true)
    expect(ask).not.toHaveBeenCalled()
  })
})

describe('dropping a change to an entry already in the book', () => {
  it('names the new amount and the one the book keeps', async () => {
    await mayDropEdit(250_000, 300_000)
    expect(ask).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        title: 'Số mới chưa lưu',
        text:
          'Vừa sửa thành 300.000 đ nhưng chưa bấm "Lưu thay đổi". ' +
          'Bỏ số mới thì khoản này vẫn giữ số cũ là 250.000 đ.',
        yes: 'Bỏ số mới',
        no: 'Quay lại',
      }),
    )
  })
})

describe.each([
  ['a new amount', () => mayDrop([1])],
  ['a change', () => mayDropEdit(1, 2)],
])('the answer about %s', (_name, drop) => {
  it.each([true, false])('is passed on: %s', async (yes) => {
    ask.mockResolvedValue(yes)
    expect(await drop()).toBe(yes)
  })
})

// How long a message stays: an error is long to read, and a button takes time to reach.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Messages } from './Messages'

const SHORT = 5000
const LONG = 8000

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('how long a message stays', () => {
  it.each<[string, number, (messages: Messages) => void]>([
    ['a plain one', SHORT, (m) => m.notify('ok', 'Đã lưu.')],
    ['"Đã lấy lại như cũ."', SHORT, (m) => m.notifyUndone()],
    ['an error', LONG, (m) => m.notify('error', 'Chưa lưu được.')],
    ['a failed save', LONG, (m) => m.notifySaveFailed()],
    ['one that can be taken back', LONG, (m) => m.notify('ok', 'Đã xoá.', () => {})],
  ])('%s: %i ms', (_name, time, say) => {
    const messages = new Messages()
    say(messages)
    vi.advanceTimersByTime(time - 1)
    expect(messages.toast.value).not.toBeNull()
    vi.advanceTimersByTime(1)
    expect(messages.toast.value).toBeNull()
  })
  it('counts from the last message, not from the one it replaced', () => {
    const messages = new Messages()
    messages.notify('ok', 'một')
    vi.advanceTimersByTime(SHORT - 1)
    messages.notify('error', 'hai')
    vi.advanceTimersByTime(LONG - 1)
    expect(messages.toast.value?.text).toBe('hai')
    vi.advanceTimersByTime(1)
    expect(messages.toast.value).toBeNull()
  })
})

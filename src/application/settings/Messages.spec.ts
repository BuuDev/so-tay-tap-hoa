// How long a message stays: trouble until it is put away, and a button takes time to reach.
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
    messages.notify('ok', 'hai', () => {})
    vi.advanceTimersByTime(LONG - 1)
    expect(messages.toast.value?.text).toBe('hai')
    vi.advanceTimersByTime(1)
    expect(messages.toast.value).toBeNull()
  })
})

describe('trouble', () => {
  const AN_HOUR = 3_600_000
  const TROUBLE: [string, (messages: Messages) => void][] = [
    ['an error', (m) => m.notify('error', 'Chưa lưu được.')],
    ['a failed save', (m) => m.notifySaveFailed()],
    ['an error with something to take back', (m) => m.notify('error', 'Chưa lưu được.', () => {})],
  ]
  const said = (say: (messages: Messages) => void) => {
    const messages = new Messages()
    say(messages)
    return messages
  }

  it.each(TROUBLE)('stays until it is put away: %s', (_name, say) => {
    const messages = said(say)
    vi.advanceTimersByTime(AN_HOUR)
    expect(messages.toast.value?.kind).toBe('error')
    messages.dismiss()
    expect(messages.toast.value).toBeNull()
  })
  it.each(TROUBLE)('gives way to another message, which then goes by itself: %s', (_name, say) => {
    const messages = said(say)
    messages.notify('ok', 'Đã lưu.')
    expect(messages.toast.value?.text).toBe('Đã lưu.')
    vi.advanceTimersByTime(SHORT)
    expect(messages.toast.value).toBeNull()
  })
  it('is not taken away by the time of the message it replaced', () => {
    const messages = said((m) => m.notify('ok', 'một'))
    messages.notify('error', 'hai')
    vi.advanceTimersByTime(AN_HOUR)
    expect(messages.toast.value?.text).toBe('hai')
  })
})

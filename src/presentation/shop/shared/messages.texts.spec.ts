// What the app says by itself, in words.
import { describe, expect, it } from 'vitest'
import type { AppMessage, UndoKind } from '../../../composition/shop'
import { BACKUP_NOT_SAVED, toastText, UNDO_LABEL } from './messages.texts'

// Typed by code, so a new one without a case here fails the type check.
const MESSAGES: { [Code in AppMessage['code']]: Extract<AppMessage, { code: Code }> } = {
  'save-failed': { code: 'save-failed' },
  undone: { code: 'undone' },
  restored: { code: 'restored', count: 12, total: 40 },
}
const LABELS: Record<UndoKind, string> = { change: 'Lấy lại', restore: 'Bỏ phần vừa khôi phục' }

describe('the messages of the app', () => {
  it.each(Object.values(MESSAGES))('$code has a sentence', (message) => {
    const text = toastText(message)
    expect(text.trim()).not.toBe('')
    expect(text).not.toMatch(/undefined|\[object/)
    expect(text).toMatch(/\.$/)
  })
  it('says how many entries came from the file', () => {
    expect(toastText(MESSAGES.restored)).toBe('Đã khôi phục 12 khoản từ tệp. Sổ đang có 40 khoản.')
  })
  it('says what to do when the device could not save', () => {
    for (const text of [toastText(MESSAGES['save-failed']), BACKUP_NOT_SAVED]) {
      expect(text).toContain('Hãy xoá bớt ảnh hoặc video rồi thử lại.')
    }
  })
  it('leaves the words of a screen as they are', () => {
    expect(toastText('Đã xoá.')).toBe('Đã xoá.')
  })
  it('calls the button that takes back by what it takes back', () => {
    expect(UNDO_LABEL).toEqual(LABELS)
  })
})

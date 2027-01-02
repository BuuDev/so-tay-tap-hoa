import type { AppMessage, Toast, UndoKind } from '../../../composition/shop'

/** The button of a message that can take back what was just done. */
export const UNDO_LABEL: Record<UndoKind, string> = { change: 'Lấy lại', restore: 'Bỏ phần vừa khôi phục' }

/** The button that puts a message away. */
export const CLOSE_LABEL = 'Đóng'

const SAYS: { [Code in AppMessage['code']]: (message: Extract<AppMessage, { code: Code }>) => string } = {
  'save-failed': () =>
    'Chưa lưu được việc vừa làm. Những gì đã lưu trước đó vẫn còn. Có thể bộ nhớ của máy đã đầy. Hãy xoá bớt ảnh hoặc video rồi thử lại.',
  undone: () => 'Đã lấy lại như cũ.',
  restored: ({ count, total }) => `Đã khôi phục ${count} khoản từ tệp. Sổ đang có ${total} khoản.`,
}

/** A message in words: those of the screen that gave it, or the ones for what the app says by itself. */
export function toastText(text: Toast['text']): string {
  if (typeof text === 'string') return text
  const say = SAYS[text.code] as (message: AppMessage) => string
  return say(text)
}

/** Follows "Chưa khôi phục được." */
export const BACKUP_NOT_SAVED =
  'Không lưu được vào máy này, có thể bộ nhớ đã đầy. Hãy xoá bớt ảnh hoặc video rồi thử lại.'

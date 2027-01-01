import type { Question } from '../../../../composition/shop'
import type { BookPlace } from '../../../../domain/account/bookPlace'
import type { BackupFileProblem } from '../../../../domain/revenue'

export const BACKUP_TEXTS = {
  title: 'Sao lưu và khôi phục sổ',
  pressToOpen: 'Bấm để mở',
  pressToFold: 'Bấm để thu gọn',
  last: (date: string) => `Lần sao lưu gần nhất: ${date}.`,
  never: 'Chưa sao lưu lần nào.',
  size: (count: number) => `Sổ đang có ${count} khoản.`,
  save: 'Sao lưu ra tệp',
  saveHint: 'Trên iPhone: bấm nút này rồi chọn "Lưu vào Tệp", hoặc gửi qua Zalo cho chính mình.',
  restore: 'Khôi phục từ tệp',
  restoreHint:
    'Khôi phục là thêm các khoản trong tệp vào sổ đang có, không xoá khoản nào. Khoản nào đã sửa hoặc xoá sau khi sao lưu thì trở lại như trong tệp. Dùng khi đổi máy hoặc mất sổ.',
  fileTitle: 'Bản sao lưu sổ doanh thu',
  shared: 'Đã sao lưu sổ. Tệp nằm ở nơi vừa chọn, ví dụ ứng dụng Tệp hoặc Zalo.',
  downloaded: 'Đã tải tệp sao lưu vào mục Tải về của máy này. Hãy chép thêm một bản sang nơi khác.',
  saveFailed: 'Chưa sao lưu được. Sổ vẫn còn trên máy này. Hãy bấm "Sao lưu ra tệp" lần nữa.',
  emptyFile: 'Tệp này không có khoản nào nên không khôi phục. Sổ đang có không đổi. Hãy chọn tệp khác.',
  unreadable: 'Không mở được tệp này. Sổ đang có không đổi. Hãy chọn tệp khác.',
  restoreFailed: (reason: string) => `Chưa khôi phục được. ${reason}`,
} as const

/** Which entry is broken is no help to the person; it is in the error on the console. */
export const FILE_PROBLEMS: Record<BackupFileProblem, string> = {
  'not-a-backup': 'Tệp này không phải bản sao lưu của Sổ doanh thu. Sổ đang có không đổi. Hãy chọn tệp khác.',
  'bad-entry': 'Tệp này bị hỏng. Sổ đang có không đổi. Nếu có bản sao lưu khác, hãy chọn tệp đó.',
}

const STORED = 'Sổ đã tự lưu trữ trên tài khoản. Chỉ cần sao lưu ra tệp khi muốn giữ riêng một bản.'

const WHY: Record<BookPlace, string> = {
  locked: 'Tài khoản đang bị khoá nên những gì ghi thêm chỉ mới có trên máy này. Nên sao lưu ra tệp để giữ một bản.',
  'signed-out':
    'Máy này đã đăng xuất nên những gì ghi thêm chỉ mới có trên máy này. Hãy đăng nhập lại, hoặc sao lưu ra tệp.',
  device:
    'Sổ chỉ lưu trên máy này. Mỗi tháng nên sao lưu một lần và giữ tệp ở nơi khác, lỡ hỏng máy hay xoá nhầm ứng dụng thì vẫn còn sổ.',
  saved: STORED,
  unsaved: STORED,
}

/** Signed out of an account without a phone number: signing in again cannot be done yet, so it is not offered. */
const WHY_NO_PHONE =
  'Máy này đã đăng xuất. Tài khoản không có số điện thoại nên chưa đăng nhập lại được, và những gì ghi thêm chỉ mới có trên máy này. Hãy bấm "Sao lưu ra tệp" để giữ một bản, rồi liên hệ người quản trị để thêm số điện thoại.'

/**
 * Why to back up, or why there is no need. `stuck`: how many changes could not be sent to the account;
 * `noPhone`: the account has no phone number.
 */
export function whyBackUp(place: BookPlace, stuck: number, noPhone: boolean): string {
  if (place === 'signed-out' && noPhone) return WHY_NO_PHONE
  if (place !== 'unsaved' || stuck === 0) return WHY[place]
  return `Còn ${stuck} thay đổi chỉ mới có trên máy này, chưa lưu trữ trên tài khoản. Muốn chắc thì sao lưu ra tệp.`
}

export const restoreQuestion = (count: number, onAccount: boolean): Question => ({
  title: 'Khôi phục từ tệp này?',
  text:
    `Tệp có ${count} khoản. Khôi phục là thêm các khoản này vào sổ đang có, không xoá khoản nào. Khoản nào đã sửa hoặc xoá sau khi sao lưu thì trở lại như trong tệp.` +
    (onAccount ? ' Các thay đổi này cũng được lưu trữ trên tài khoản.' : ''),
  yes: 'Khôi phục',
})

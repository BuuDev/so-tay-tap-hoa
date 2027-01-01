import type { BookPlace } from '../../../domain/account/bookPlace'

export const INSTALL_TEXTS = {
  title: 'Thêm ứng dụng vào màn hình chính',
  iphone: 'Trên iPhone, iPad',
  openSafari: 'Mở trang này bằng Safari (biểu tượng la bàn xanh).',
  // The icon of the button stands between these words.
  pressShare: 'Bấm nút Chia sẻ',
  shareLooks: ': hình vuông có mũi tên chỉ lên. Không thấy thì bấm nút có ba chấm',
  dotsFirst: 'trước.',
  lastSteps: [
    'Kéo bảng lên, chọn "Thêm vào Màn hình chính".',
    'Nếu có dòng "Mở dưới dạng ứng dụng web" thì để bật. Bấm "Thêm".',
    'Từ nay luôn mở ứng dụng bằng biểu tượng mới ở màn hình chính.',
  ],
  whenEmpty: 'Mở ứng dụng mới mà sổ trống?',
  mac: 'Trên máy Mac:',
  macStep: 'trong Safari chọn Tệp, rồi "Thêm vào Dock".',
} as const

/** What to do about the book already on this device before the app moves to the home screen. */
export interface CarryOver {
  first: { title: string; lines: string[] }
  /** Under "Mở ứng dụng mới mà sổ trống?". */
  whenEmpty: string
}

const KEEP_TITLE = 'Làm trước: giữ lại sổ đã ghi ở đây.'
const SIGN_IN_AGAIN = 'Vào Cài đặt, đăng nhập bằng cùng số điện thoại là thấy lại sổ.'
const SIGN_IN_OR_RESTORE =
  'Sổ cũ vẫn còn trong Safari. Vào Cài đặt: đăng nhập cùng tài khoản, hoặc bấm "Khôi phục từ tệp" rồi chọn tệp vừa lưu.'
const RESTORE = 'Sổ cũ vẫn còn trong Safari. Vào Cài đặt, bấm "Khôi phục từ tệp" rồi chọn tệp vừa lưu.'

const WITH_ACCOUNT: Record<Exclude<BookPlace, 'device'>, CarryOver> = {
  saved: {
    first: { title: 'Sổ đã lưu trữ trên tài khoản, không cần làm gì trước.', lines: [] },
    whenEmpty: SIGN_IN_AGAIN,
  },
  unsaved: {
    first: {
      title: 'Làm trước: đợi lưu trữ xong.',
      lines: ['Xem phần Tài khoản, khi nào hiện "Đã lưu trữ" thì làm tiếp.'],
    },
    whenEmpty: SIGN_IN_AGAIN,
  },
  locked: {
    first: { title: KEEP_TITLE, lines: ['Bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp".'] },
    whenEmpty: RESTORE,
  },
  'signed-out': {
    first: {
      title: KEEP_TITLE,
      lines: [
        'Đăng nhập lại ở phần Tài khoản, đợi hiện "Đã lưu trữ". Không đăng nhập được thì bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp".',
      ],
    },
    whenEmpty: SIGN_IN_OR_RESTORE,
  },
}

/** The app on the home screen starts signed out, and an account without a phone number cannot sign in there. */
const WITHOUT_PHONE: CarryOver = {
  first: {
    title: KEEP_TITLE,
    lines: [
      'Tài khoản này không có số điện thoại nên chưa đăng nhập được ở ứng dụng mới.',
      'Bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp". Sau đó liên hệ người quản trị để thêm số.',
    ],
  },
  whenEmpty: RESTORE,
}

/** `canSignIn`: this build of the app has accounts at all. `noPhone`: the account has no phone number. */
export function carryOver(place: BookPlace, canSignIn: boolean, noPhone: boolean): CarryOver {
  if (noPhone && place !== 'device' && place !== 'locked') return WITHOUT_PHONE
  if (place !== 'device') return WITH_ACCOUNT[place]
  const byFile = 'Không có tài khoản thì bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp".'
  const byAccount = 'Có tài khoản thì đăng nhập ở phần Tài khoản, đợi hiện "Đã lưu trữ".'
  return {
    first: { title: KEEP_TITLE, lines: canSignIn ? [byAccount, byFile] : [byFile] },
    whenEmpty: canSignIn ? SIGN_IN_OR_RESTORE : RESTORE,
  }
}

import type { Question } from '../../../../composition/shop'

export const ACCOUNT_TEXTS = {
  title: 'Tài khoản',
  why: 'Có tài khoản thì sổ được lưu trữ trên tài khoản: mất máy hay đổi máy vẫn còn sổ, và xem được trên cả điện thoại lẫn máy tính. Không có tài khoản vẫn ghi sổ như thường.',
  signIn: 'Đăng nhập',
  using: 'Đang dùng số điện thoại',
  usingNoPhone: 'Đang dùng tài khoản không có số điện thoại',
  signOut: 'Đăng xuất',
  stored: 'Đã lưu trữ',
  storing: 'Đang lưu trữ…',
  locked: 'Tài khoản đang bị khoá',
  notConnected: 'Chưa kết nối được tài khoản',
  waiting: (count: number) => `Còn ${count} thay đổi chưa lưu trữ trên tài khoản`,
  waitingHint:
    'Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G, có mạng lại ứng dụng sẽ tự lưu trữ. Nếu có mạng mà vẫn vậy, hãy liên hệ người quản trị. Thay đổi là những việc như ghi, sửa, xoá khoản hoặc sửa thông tin cửa hàng.',
  notConnectedHint: 'Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G, có mạng lại ứng dụng sẽ tự kết nối.',
  storeNow: 'Lưu trữ ngay',
  storeNowDone: 'Đã lưu trữ.',
  storeNowFailed: 'Chưa lưu trữ được. Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G rồi bấm lại.',
  otherDevice: 'Trên máy khác, đăng nhập bằng số điện thoại và mật khẩu này để xem cùng một sổ.',
  otherDeviceNoPhone:
    'Tài khoản này không có số điện thoại nên chưa đăng nhập được trên máy khác. Hãy liên hệ người quản trị để thêm số.',
  signedOut: 'Đã đăng xuất. Sổ vẫn còn trên máy này.',
  signOutFailed: 'Chưa đăng xuất được. Hãy thử lại.',
} as const

const NO_WAY_BACK =
  'Tài khoản này không có số điện thoại, nên đăng xuất rồi thì chưa đăng nhập lại được cho tới khi người quản trị thêm số.'

/** `phone` is '' for an account without one: signing out of it locks the person out. */
export const signOutQuestion = (waiting: number, phone: string): Question =>
  waiting > 0
    ? {
        title: 'Đăng xuất khi chưa lưu trữ xong?',
        text: phone
          ? `Còn ${waiting} thay đổi chưa lưu trữ trên tài khoản. Chúng vẫn còn trên máy này, đăng nhập lại mới được lưu trữ. Muốn đăng nhập lại phải nhớ mật khẩu.`
          : `Còn ${waiting} thay đổi chưa lưu trữ trên tài khoản. Chúng vẫn còn trên máy này. ${NO_WAY_BACK}`,
        yes: 'Vẫn đăng xuất',
        danger: true,
      }
    : {
        title: 'Đăng xuất khỏi máy này?',
        text: phone
          ? 'Sổ vẫn còn trên máy này. Những gì ghi thêm chỉ có trên máy này cho tới khi đăng nhập lại. Muốn đăng nhập lại phải nhớ mật khẩu.'
          : `Sổ vẫn còn trên máy này. ${NO_WAY_BACK} Trong lúc đó, những gì ghi thêm chỉ có trên máy này.`,
        yes: 'Đăng xuất',
      }

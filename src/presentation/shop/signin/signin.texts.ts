import type { Question } from '../../../composition/shop'
import type { AuthError, EnterResult } from '../../../composition/sync'
import { ACCOUNT_LOCKED } from '../shared/signedOut.texts'

/** What keeps a person from signing in; 'taken' belongs to creating an account, which this app does not do. */
export type SignInProblem = Exclude<AuthError['problem'], 'taken'>

export const SIGN_IN_PROBLEMS: Record<SignInProblem, string> = {
  wrong: 'Số điện thoại hoặc mật khẩu chưa đúng. Hãy gõ lại.',
  locked: ACCOUNT_LOCKED,
  network: 'Chưa vào được mạng. Hãy xem lại Wi-Fi hoặc 4G rồi bấm "Đăng nhập".',
  other:
    'Có lỗi chưa rõ nguyên nhân. Hãy đợi vài phút rồi bấm "Đăng nhập". Nếu vẫn không được, hãy liên hệ người quản trị. Sổ trên máy này không mất.',
}

/** What to tell the person when signing in went through but this device did not take the account's book. */
export const NOT_ENTERED: Record<Exclude<EnterResult, 'ok' | 'unsent'>, string> = {
  declined: 'Chưa đăng nhập. Sổ trên máy này vẫn giữ nguyên. Bấm "Quay lại" để ghi sổ tiếp.',
  unreachable: 'Chưa lấy được sổ từ tài khoản. Hãy xem lại Wi-Fi hoặc 4G rồi bấm "Đăng nhập".',
  unsaved: 'Không lưu được sổ vào máy này, có thể bộ nhớ đã đầy. Hãy xoá bớt ảnh hoặc video rồi bấm "Đăng nhập".',
}

/** What the screen says back, and where: under the box it is about, or above the button. */
export interface SignInNotice {
  at: 'phone' | 'password' | 'form'
  /** 'info' when it only follows from what the person chose; 'warning' when that leaves something to do. */
  tone: 'error' | 'warning' | 'info'
  text: string
}

export const SIGN_IN_TEXTS = {
  title: 'Đăng nhập',
  phone: 'Số điện thoại',
  password: 'Mật khẩu',
  showPassword: 'Hiện mật khẩu',
  forgot: 'Quên mật khẩu? Hãy liên hệ người quản trị. Trong lúc đó vẫn ghi sổ như thường.',
  /** Whose book this device holds, short enough to leave the boxes in view; `phone` is '' for an account without one. */
  ownBook: (phone: string) =>
    phone
      ? `Sổ trên máy này là của số ${phone}.`
      : 'Sổ trên máy này là của tài khoản không có số điện thoại nên chưa đăng nhập lại được. Hãy liên hệ người quản trị để thêm số.',
  signIn: 'Đăng nhập',
  signingIn: 'Đang đăng nhập…',
  noAccount: 'Quên mật khẩu hoặc chưa có tài khoản? Hãy liên hệ người quản trị. Chưa đăng nhập vẫn ghi sổ như thường.',
  badPhone: 'Số điện thoại cần đủ 10 số, bắt đầu bằng số 0. Hãy xem lại và gõ cho đủ.',
  noPassword: 'Hãy gõ mật khẩu.',
  /** Goes before what went wrong when that is told on another screen, which does not show what it is about. */
  failed: 'Chưa đăng nhập được.',
  done: 'Đã đăng nhập. Từ nay sổ tự lưu trữ trên tài khoản.',
  /** `old` is '' for an account without a phone number, which cannot sign in until it is given one. */
  notSwitched: (old: string) =>
    old
      ? `Chưa đổi tài khoản. Hãy đăng nhập lại số điện thoại ${old} để lưu trữ xong sổ cũ. Không đăng nhập lại được thì bấm "Quay lại", rồi bấm "Sao lưu ra tệp" trong Cài đặt.`
      : 'Chưa đổi tài khoản. Tài khoản cũ không có số điện thoại nên chưa đăng nhập lại được. Hãy bấm "Quay lại", rồi bấm "Sao lưu ra tệp" trong Cài đặt để giữ sổ cũ, rồi liên hệ người quản trị để thêm số điện thoại.',
} as const

/** Before another account takes this device over while the old one's changes are not stored yet; `old` may be ''. */
export const switchQuestion = (waiting: number, old: string): Question => ({
  title: 'Đổi tài khoản khi sổ cũ chưa lưu trữ xong?',
  text: old
    ? `Đổi bây giờ thì mất hẳn ${waiting} thay đổi của số ${old} chưa lưu trữ trên tài khoản. Nên bấm "Không", đăng nhập lại số ${old}, đợi hiện "Đã lưu trữ" rồi hãy đổi. Không đăng nhập lại được thì bấm "Không", rồi sao lưu sổ ra tệp trong Cài đặt trước.`
    : `Máy này còn ${waiting} thay đổi của tài khoản cũ chưa lưu trữ trên tài khoản. Đổi bây giờ thì những thay đổi này mất hẳn. Hãy bấm "Không", rồi sao lưu sổ ra tệp trong Cài đặt trước. Muốn lưu trữ nốt sổ cũ, hãy liên hệ người quản trị để thêm số điện thoại cho tài khoản cũ.`,
  yes: 'Vẫn đổi, chịu mất',
  danger: true,
})

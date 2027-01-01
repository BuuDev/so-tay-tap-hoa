import { AdminError, type AdminProblem, type PasswordChange } from '../../../composition/admin'

const PROBLEMS: Record<AdminProblem, string> = {
  wrong: 'Email hoặc mật khẩu chưa đúng.',
  'not-admin': 'Tài khoản này không có quyền quản trị.',
  'signed-out': 'Đã hết thời gian đăng nhập. Hãy đăng nhập lại.',
  'bad-phone': 'Số điện thoại cần đủ 10 số, bắt đầu bằng số 0.',
  'bad-password': 'Mật khẩu cần ít nhất 8 ký tự.',
  'guessable-password': 'Mật khẩu này dễ đoán quá. Đừng dùng số điện thoại, một ký tự lặp lại hay dãy số liền nhau.',
  taken: 'Số điện thoại này đã có tài khoản.',
  'same-phone': 'Số mới trùng với số đang dùng.',
  'phone-mismatch': 'Chưa gõ đúng số điện thoại của tài khoản này.',
  'not-found': 'Không tìm thấy tài khoản này. Hãy bấm "Làm mới".',
  'not-a-shop': 'Đây không phải tài khoản của cửa hàng nên không đổi được ở đây.',
  'bad-request': 'Chưa làm được. Hãy tải lại trang rồi thử lại.',
  network: 'Chưa vào được mạng. Hãy xem lại mạng rồi bấm lại.',
  other: 'Chưa làm được. Đợi vài phút rồi bấm lại.',
}

/** How changing the administrator's own password went, in words. */
export const PASSWORD_CHANGES: Record<PasswordChange, string> = {
  ok: 'Đã đổi mật khẩu. Các máy khác phải đăng nhập lại.',
  'wrong-current': 'Mật khẩu hiện tại chưa đúng. Hãy gõ lại.',
  'bad-password': PROBLEMS['bad-password'],
  'guessable-password': PROBLEMS['guessable-password'],
  'same-password': 'Mật khẩu mới trùng mật khẩu hiện tại. Hãy gõ mật khẩu khác.',
  network:
    'Chưa rõ đã đổi được hay chưa. Hãy xem lại mạng rồi đăng nhập lại bằng mật khẩu mới; không được thì dùng mật khẩu cũ.',
}

/** The box a problem is about; what is not here is about no box in particular. */
const FIELDS = {
  'bad-phone': 'phone',
  taken: 'phone',
  'same-phone': 'phone',
  'bad-password': 'password',
  'guessable-password': 'password',
  'phone-mismatch': 'confirmation',
} as const satisfies Partial<Record<AdminProblem, string>>

export type FailedField = (typeof FIELDS)[keyof typeof FIELDS]

/** What went wrong, and next to which box to say so; null for the form as a whole. */
export interface Failure {
  text: string
  field: FailedField | null
}

const problemOf = (error: unknown): AdminProblem => (error instanceof AdminError ? error.problem : 'other')

/** What to show a person for something that went wrong. */
export function explain(error: unknown): string {
  console.error(error)
  return PROBLEMS[problemOf(error)]
}

export function failureOf(error: unknown): Failure {
  const fields: Partial<Record<AdminProblem, FailedField>> = FIELDS
  return { text: explain(error), field: fields[problemOf(error)] ?? null }
}

import { AdminError, type AdminProblem } from '../../composition/admin'

const PROBLEMS: Record<AdminProblem, string> = {
  wrong: 'Email hoặc mật khẩu chưa đúng.',
  'not-admin': 'Tài khoản này không có quyền quản trị.',
  'signed-out': 'Phiên đăng nhập đã hết. Hãy đăng nhập lại.',
  'bad-phone': 'Số điện thoại cần đủ 10 số, bắt đầu bằng số 0.',
  'bad-password': 'Mật khẩu cần ít nhất 8 ký tự.',
  'guessable-password':
    'Mật khẩu này dễ đoán quá. Đừng dùng số điện thoại, một ký tự lặp lại hay dãy số liền nhau.',
  taken: 'Số điện thoại này đã có tài khoản.',
  'not-found': 'Không tìm thấy tài khoản này. Hãy bấm Làm mới.',
  'not-a-shop': 'Đây không phải tài khoản của tiệm nên không đổi được ở đây.',
  'bad-request': 'Chưa làm được. Hãy tải lại trang rồi thử lại.',
  network: 'Chưa vào được mạng. Hãy xem lại mạng rồi bấm lại.',
  other: 'Chưa làm được. Đợi vài phút rồi bấm lại.',
}

/** What to show a person for something that went wrong. */
export function explain(error: unknown): string {
  console.error(error)
  return PROBLEMS[error instanceof AdminError ? error.problem : 'other']
}

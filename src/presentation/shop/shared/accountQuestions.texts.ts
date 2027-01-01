import type { AccountQuestion, Question } from '../../../composition/shop'

/** The answer that changes nothing, the same for every question. */
export const QUESTION_NO = 'Không'

// An account may have no phone number; each sentence then names the account another way.
const switchText = (phone: string, previousPhone: string): string =>
  [
    `Máy này đang giữ sổ của ${previousPhone ? `số điện thoại ${previousPhone}` : 'tài khoản khác'}.`,
    // Asked only once nothing is waiting any more; changes still waiting get a question of their own.
    'Sổ này đã lưu trữ xong trên tài khoản đó.',
    phone ? `Đổi xong, máy chỉ hiện sổ của số ${phone}.` : 'Đổi xong, máy chỉ hiện sổ của tài khoản vừa đăng nhập.',
    previousPhone
      ? `Muốn xem lại sổ cũ phải đăng nhập lại số ${previousPhone} và nhớ mật khẩu.`
      : 'Muốn xem lại sổ cũ phải liên hệ người quản trị để thêm số điện thoại cho tài khoản cũ, rồi đăng nhập lại.',
  ].join(' ')

const ASKS: Record<AccountQuestion['code'], (about: AccountQuestion) => Question> = {
  join: ({ phone, count }) => ({
    title: 'Thêm sổ trên máy này vào tài khoản?',
    text: `Máy này đang có ${count} khoản. Các khoản này sẽ được thêm vào sổ của ${phone ? `số điện thoại ${phone}` : 'tài khoản vừa đăng nhập'} và không tách ra lại được. Nếu máy khác đã ghi cùng những khoản này thì sẽ bị tính hai lần. Bấm "Không" thì sổ vẫn còn nguyên trên máy này.`,
    yes: 'Thêm vào tài khoản',
  }),
  rejoin: ({ phone, count }) => ({
    title: 'Thêm sổ trên máy này vào tài khoản mới?',
    text: `Số ${phone} nay là một tài khoản mới. Máy này còn giữ ${count} khoản đã ghi khi dùng tài khoản cũ. Các khoản này sẽ được thêm vào tài khoản mới và không tách ra lại được. Bấm "Không" thì sổ vẫn còn nguyên trên máy này.`,
    yes: 'Thêm vào tài khoản',
  }),
  switch: ({ phone, previousPhone }) => ({
    title: phone ? 'Đổi sang sổ của số điện thoại khác?' : 'Đổi sang sổ của tài khoản khác?',
    text: switchText(phone, previousPhone),
    yes: 'Đổi sổ',
    danger: true,
  }),
}

/** A question in words: those of the screen that asks, or the ones for joining an account. */
export const questionText = (asked: Question | AccountQuestion): Question =>
  'code' in asked ? ASKS[asked.code](asked) : asked

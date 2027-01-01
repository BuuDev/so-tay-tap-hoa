/** What several screens say about the account of this device while nobody is signed in to it, or it is locked. */
export const SIGNED_OUT = 'Máy này đã đăng xuất'
export const SIGN_IN_AGAIN = 'Đăng nhập lại'

/** Signed out of an account without a phone number. Nothing here says to sign in again: that cannot be done yet. */
export const NO_PHONE_SIGNED_OUT =
  'Sổ trên máy này là của tài khoản không có số điện thoại, nên chưa đăng nhập lại được. Những gì ghi thêm chỉ có trên máy này. Hãy liên hệ người quản trị để thêm số điện thoại. Trong lúc đó, nên bấm "Sao lưu ra tệp" trong Cài đặt.'

/** Whose book this device holds; `phone` is '' for an account without one. */
export const whoseBook = (phone: string): string =>
  phone
    ? `Sổ trên máy này là của số điện thoại ${phone}. Hãy đăng nhập lại để sổ tiếp tục được lưu trữ trên tài khoản.`
    : NO_PHONE_SIGNED_OUT

export const ACCOUNT_LOCKED =
  'Tài khoản này đang bị khoá. Hãy liên hệ người quản trị. Sổ vẫn còn trên máy này và vẫn ghi được.'

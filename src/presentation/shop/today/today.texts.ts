import type { DeclarationDue } from '../../../domain/reminder/due'
import { dayOfMonth, monthOf } from '../../../domain/revenue'

export const TODAY = {
  question: 'Hôm nay bán được bao nhiêu?',
  write: 'Ghi tiền bán hàng',
  edit: 'Sửa khoản đã ghi',
  yesterday: 'Hôm qua',
  today: 'Hôm nay',
  otherDay: 'Chọn ngày',
  pickDay: 'Chọn ngày cần ghi trên lịch.',
  /** "Ghi cho thứ ba, ngày 22/12": short, so it stays on one line above the amount box. */
  writingFor: (date: string): string => `Ghi cho ${dayOfMonth(date).toLowerCase()}/${monthOf(date)}`,
  written: { today: 'Đã ghi hôm nay', yesterday: 'Đã ghi hôm qua' },
  nothing: 'Chưa ghi khoản nào cho ngày này.',
  month: (month: number): string => `Tháng ${month}`,
  year: (year: number): string => `Cả năm ${year}`,
}

export const NOTICES = {
  taxDue: ({ year, days }: DeclarationDue): string =>
    days >= 0 ? `Còn ${days} ngày để báo doanh thu năm ${year}` : `Đã quá hạn báo doanh thu năm ${year}`,
  taxOpen: 'Xem cách báo',
  signedOutMore:
    'Vẫn ghi sổ được, nhưng những gì ghi thêm chỉ mới có trên máy này. Hãy đăng nhập lại để lưu trữ trên tài khoản.',
  locked:
    'Tài khoản đang bị khoá. Vẫn ghi sổ được, nhưng những gì ghi thêm chỉ mới có trên máy này. Hãy liên hệ người quản trị.',
  stuck: (count: number): string => `Còn ${count} thay đổi chưa lưu trữ trên tài khoản`,
  stuckMore:
    'Sổ vẫn còn trên máy này. Có mạng lại ứng dụng sẽ tự lưu trữ. Nếu có mạng mà vẫn vậy, hãy liên hệ người quản trị.',
  install: 'Thêm ứng dụng vào màn hình chính để lần sau chạm một cái là mở.',
  installSaved: 'Mở ứng dụng ở màn hình chính lần đầu, hãy đăng nhập lại để thấy sổ.',
  installCarry: 'Sổ đã ghi ở đây không tự sang ứng dụng ở màn hình chính. Hãy xem cách chuyển sổ trước khi thêm.',
  installHow: 'Xem cách thêm',
  installNo: 'Không cần',
  installLater: 'Khi cần, vào Cài đặt, xem phần "Thêm ứng dụng vào màn hình chính".',
  backup: { never: 'Nên sao lưu sổ', 'long-ago': 'Đã lâu chưa sao lưu sổ' },
  backupMore: 'Sổ chỉ lưu trên máy này. Hãy sao lưu ra tệp, lỡ hỏng máy thì vẫn còn sổ.',
  backupSignIn: 'Có tài khoản thì chỉ cần đăng nhập, sổ sẽ tự lưu trữ trên tài khoản.',
  backupOpen: 'Mở phần sao lưu',
  signIn: 'Đăng nhập',
}

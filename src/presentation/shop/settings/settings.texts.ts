import type { ReminderTime } from '../../../domain/reminder/reminder'
import type { FontScale } from '../../../domain/settings/settings'

export const FONT_TEXTS = { title: 'Cỡ chữ' } as const

export const FONT_SCALES: { value: FontScale; label: string }[] = [
  { value: 'normal', label: 'Vừa' },
  { value: 'large', label: 'To' },
  { value: 'xlarge', label: 'Rất to' },
]

/** "20:30" reads "20 giờ 30", "20:00" reads "20 giờ"; kept whole, or "30" would end up on a line of its own. */
export const spokenTime = (time: ReminderTime): string =>
  time.replace(':', '\u00a0giờ\u00a0').replace('\u00a0giờ\u00a000', '\u00a0giờ')

/** Under the title of a part that is folded away. */
export const FOLD_TEXTS = { pressToOpen: 'Bấm để mở', pressToFold: 'Bấm để thu gọn' } as const

export const REMINDER_TEXTS = {
  title: 'Nhắc ghi sổ mỗi ngày',
  hint: 'Đến giờ đã chọn, điện thoại tự nhắc "Ghi tiền bán hàng hôm nay", ngày nào cũng nhắc. Đặt ở máy nào thì máy đó nhắc, nên hãy đặt trên điện thoại.',
  time: 'Nhắc vào lúc',
  set: 'Đặt nhắc',
  notes: [
    'Bấm nút trên, điện thoại mở phần Lịch và hỏi có thêm không: bấm "Thêm" (hoặc "Thêm tất cả").',
    'Muốn đổi giờ: mở ứng dụng Lịch, xoá lời nhắc cũ (chọn "Xoá tất cả sự kiện tương lai"), rồi đặt lại ở đây.',
    'Muốn tắt: xoá lời nhắc đó trong ứng dụng Lịch.',
  ],
} as const

export const SHOP_TEXTS = {
  title: 'Thông tin cửa hàng',
  hint: 'Thông tin này được in ở đầu sổ doanh thu.',
  shopName: 'Tên cửa hàng',
  shopNameHint: 'Nên ghi đúng tên trên giấy đăng ký hộ kinh doanh, vì tên này được in lên sổ.',
  ownerName: 'Họ tên chủ hộ',
  taxCode: 'Mã số thuế',
  address: 'Địa chỉ cửa hàng',
  save: 'Lưu thông tin',
  saved: 'Đã lưu thông tin cửa hàng.',
} as const

export const RULES_TEXTS = {
  title: 'Mức thuế (chỉ sửa khi luật đổi)',
  hint: 'Đang đặt theo Nghị định 141/2026: cả năm bán từ 1 tỷ đồng trở xuống không phải nộp thuế. Bán hàng hoá: thuế giá trị gia tăng 1%, thuế thu nhập cá nhân 0,5%.',
  threshold: 'Mức phải nộp thuế: cả năm bán trên',
  vatRate: 'Thuế giá trị gia tăng (%)',
  pitRate: 'Thuế thu nhập cá nhân (%)',
  save: 'Lưu mức thuế',
  reset: 'Đặt lại như luật hiện nay',
  saved: 'Đã lưu mức thuế.',
  invalid: 'Mức phải nộp thuế phải lớn hơn 0 và tỷ lệ thuế phải là số từ 0 đến 100.',
} as const

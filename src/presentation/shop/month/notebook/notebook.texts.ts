import type { Question } from '../../../../composition/shop'
import { formatVnd, notebookMatch, type TypingUnit } from '../../../../domain/revenue'

/** Plain words, or words that stand out. */
export type Piece = string | { strong: string }

export const NOTEBOOK = {
  weekdays: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'],
  askDropBulk: (total: number): Question => ({
    title: 'Xoá số tổng cả tháng?',
    text: `Tháng này đang có số tổng ${formatVnd(total)}. Nếu nay chép từng ngày thì nên xoá số đó để khỏi tính hai lần.`,
    yes: 'Xoá số tổng',
    danger: true,
  }),
  bulkDropped: 'Đã xoá số tổng cả tháng.',
  hasBulk: (total: number): string => `Tháng này đang có số tổng cả tháng ${formatVnd(total)}.`,
  hasBulkMore: 'Số đó đang được cộng thêm vào các ngày đã ghi.',
  dropBulk: 'Xoá số tổng đó',
}

/** A finger has no Enter, "+" or "n" key, and a keyboard needs no buttons for them. */
export const GUIDE: { touch: Piece[][]; keys: Piece[][] } = {
  touch: [
    ['Chạm vào ô của từng ngày rồi gõ số. Chạm sang ô khác là số được lưu.'],
    ['Một ngày có nhiều số: gõ số đầu, bấm ', { strong: 'Thêm số nữa' }, ', gõ số sau.'],
    ['Ngày không bán: bấm ', { strong: 'Nghỉ' }, '.'],
  ],
  keys: [
    ['Gõ số của từng ngày rồi bấm Enter để xuống ngày kế tiếp; số được lưu ngay.'],
    ['Một ngày có nhiều dòng trong sổ tay thì gõ nối bằng dấu cộng, ví dụ ', { strong: '500+300+1200' }, '.'],
    [
      'Ngày nghỉ bán thì bấm nút ',
      { strong: 'Nghỉ' },
      ' của ngày đó, hoặc gõ chữ ',
      { strong: 'n' },
      ' vào ô rồi Enter.',
    ],
  ],
}

export const UNIT = {
  title: 'Cách gõ số',
  /** The title of the whole guide. Names the one in use, as it decides what a typed figure means. */
  titleWith: (unit: TypingUnit): string => `Cách chép (${unit === 1000 ? 'gõ theo nghìn đồng' : 'gõ đủ số đồng'})`,
  thousands: 'Gõ theo nghìn đồng',
  full: 'Gõ đủ số đồng',
  hint: (unit: TypingUnit): string =>
    unit === 1000
      ? 'Gõ 1250 nghĩa là 1.250.000 đồng. Số lẻ dưới một nghìn thì dùng dấu phẩy: 12,5 là 12.500 đồng. Cách gõ này chỉ dùng khi chép sổ tay, ở các chỗ khác vẫn gõ đủ số đồng.'
      : 'Gõ đủ cả các số 0: 1250000 là 1.250.000 đồng.',
}

export const TABLE = {
  label: (month: number): string => `Bảng chép sổ tay tháng ${month}`,
  day: 'Ngày',
  wholeDay: 'Cả ngày',
  off: 'Nghỉ bán',
  markOff: 'Nghỉ',
  unmarkOff: 'Bỏ nghỉ',
  markOffDay: (day: number): string => `Đánh dấu ngày ${day} nghỉ bán`,
  unmarkOffDay: (day: number): string => `Bỏ đánh dấu ngày ${day} nghỉ bán`,
  box: (method: string, day: number): string => `${method} ngày ${day}`,
  addFigure: 'Thêm số nữa',
  addFigureTo: (method: string, day: number): string => `Thêm một số nữa vào ${method.toLowerCase()} ngày ${day}`,
  unreadable: 'Chưa lưu. Hãy gõ lại, chỉ dùng số và dấu cộng.',
  sum: (month: number): string => `Cả tháng ${month}`,
}

export const CHECK = {
  title: 'So với sổ tay',
  label: (month: number): string => `Tổng tháng ${month} ghi trong sổ tay`,
  hint: (unit: TypingUnit): string =>
    `Không bắt buộc. Gõ số tổng đã cộng trong sổ tay để xem đã khớp với tổng trong ứng dụng hay chưa. ${
      unit === 1000 ? 'Gõ theo nghìn đồng: 40565 là 40.565.000 đồng.' : 'Gõ đủ số đồng: 40565000 là 40.565.000 đồng.'
    }`,
  matches: 'Khớp với sổ tay.',
  matchesMore: (total: number): string => `Cả hai đều là ${formatVnd(total)}.`,
  differs: (gap: number): string => `Lệch ${formatVnd(Math.abs(gap))} so với sổ tay.`,
  differsMore: (total: number, gap: number): string =>
    `Sổ tay ghi ${formatVnd(total - gap)}, ứng dụng cộng được ${formatVnd(total)}, tức ${notebookMatch(gap) === 'more' ? 'nhiều hơn' : 'ít hơn'} sổ tay. Hãy dò lại tổng của từng ngày; nếu các ngày đều đúng thì số cộng trong sổ tay bị sai.`,
}

import type { Question } from '../../../composition/shop'
import { formatVnd, monthOf, yearOf } from '../../../domain/revenue'

/** "tháng 3 năm 2026" */
export const monthName = (yearMonth: string): string => `tháng ${monthOf(yearMonth)} năm ${yearOf(yearMonth)}`

/** The words of the sheet for one total of a whole month. */
export const MONTH_BULK = {
  sheetTitle: (yearMonth: string, written: boolean): string =>
    `${written ? 'Sửa' : 'Ghi'} số tổng ${monthName(yearMonth)}`,
  intro: (yearMonth: string): string =>
    `Dùng khi ${monthName(yearMonth)} không ghi từng ngày. Gõ tổng số tiền bán được của cả tháng. Không nhớ chia ra thế nào thì gõ hết vào ô tiền mặt.`,
  cash: 'Tiền mặt cả tháng',
  transfer: 'Chuyển khoản cả tháng',
  write: 'Ghi vào sổ',
  remove: 'Xoá số tổng',
  written: (yearMonth: string, total: number): string => `Đã ghi tổng ${monthName(yearMonth)}: ${formatVnd(total)}.`,
  removed: (yearMonth: string): string => `Đã xoá số tổng của ${monthName(yearMonth)}.`,
  askRemove: (yearMonth: string, written: number): Question => ({
    title: 'Xoá số tổng cả tháng?',
    text: `Số tổng ${monthName(yearMonth)} là ${formatVnd(written)}. Các ngày đã ghi vẫn giữ nguyên.`,
    yes: 'Xoá số tổng',
    danger: true,
  }),
}

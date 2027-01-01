import { formatVnd, type MonthProgress } from '../../../domain/revenue'
import { longDate } from '../../../domain/shared/dates'

/** "ghi 20 ngày, nghỉ 1 ngày, còn thiếu 3 ngày"; what is 0 is left out, except the days written. */
export function countedDays({ written, off, missing }: MonthProgress): string {
  const parts = [`ghi ${written} ngày`]
  if (off > 0) parts.push(`nghỉ ${off} ngày`)
  if (missing.length > 0) parts.push(`còn thiếu ${missing.length} ngày`)
  return parts.join(', ')
}

export const MONTH = {
  modes: 'Xem lịch hay chép sổ tay',
  calendar: 'Xem lịch',
  notebook: 'Chép sổ tay',
  total: 'Tổng tiền bán được trong tháng',
}

export const CALENDAR = {
  title: 'Bấm vào một ngày để ghi hoặc sửa',
  weekdays: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
  written: 'Đã ghi',
  off: 'Nghỉ bán',
  missing: 'Chưa ghi',
  today: 'Hôm nay',
  /** What a screen reader says for one square. */
  day: (date: string, state: 'written' | 'off' | 'missing', total: number): string =>
    `${longDate(date)}: ${{ written: formatVnd(total), off: 'nghỉ bán', missing: 'chưa ghi' }[state]}`,
  counted: (progress: MonthProgress): string => `Trong ${progress.passed} ngày đã qua: ${countedDays(progress)}.`,
}

export const BULK_CARD = {
  title: 'Số tổng cả tháng',
  about: 'Dành cho tháng đã qua mà không ghi từng ngày. Số này được cộng thêm vào các ngày đã ghi.',
  written: 'Số tổng đã ghi',
  write: 'Ghi số tổng cả tháng',
  edit: 'Sửa số tổng cả tháng',
}

export const WRITTEN_DAYS = {
  title: 'Các ngày đã ghi',
  none: 'Tháng này chưa ghi ngày nào.',
}

export const DAY = {
  isOff: 'Ngày này đã đánh dấu nghỉ bán.',
  markOff: 'Đánh dấu nghỉ bán',
  unmarkOff: 'Bỏ đánh dấu nghỉ bán',
  add: 'Ghi thêm cho ngày này',
  edit: 'Sửa khoản đã ghi',
  close: 'Đóng',
}

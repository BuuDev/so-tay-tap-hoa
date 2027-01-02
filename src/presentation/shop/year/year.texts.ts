import { formatVnd, notebookMatch, type NotebookMatch } from '../../../domain/revenue'

export const YEAR = {
  total: 'Tổng tiền bán được cả năm',
  quarters: 'Theo từng quý',
  /** `index` from 0 */
  quarter: (index: number): string => `Quý ${index + 1}`,
  quarterMonths: (index: number): string => `tháng ${index * 3 + 1} đến ${index * 3 + 3}`,
  month: (month: number): string => `Tháng ${month}`,
}

export const CHART = {
  title: 'Tiền bán được từng tháng',
  none: (year: number): string => `Năm ${year} chưa ghi khoản nào.`,
  best: (month: number): string => `Tháng cao nhất: tháng ${month}`,
  label: 'Biểu đồ cột tiền bán được từng tháng. Số tiền từng tháng có ở phần "Bảng 12 tháng".',
}

const AGAINST_NOTEBOOK: Record<NotebookMatch, (apart: string) => string> = {
  same: () => 'Khớp sổ tay',
  more: (apart) => `Nhiều hơn sổ tay ${apart}`,
  less: (apart) => `Ít hơn sổ tay ${apart}`,
}

export const MONTHS = {
  title: 'Bảng 12 tháng',
  month: 'Tháng',
  cash: 'Tiền mặt',
  transfer: 'chuyển khoản',
  transferHead: 'Chuyển khoản',
  total: 'Cả tháng',
  /** The amount is kept whole, or a lone "đ" would end up on a line of its own. */
  againstNotebook: (gap: number): string =>
    AGAINST_NOTEBOOK[notebookMatch(gap)](formatVnd(Math.abs(gap)).replace(' ', '\u00a0')),
  missing: 'Chưa ghi',
  ahead: 'Chưa tới',
  copy: 'Chép sổ tay',
  writeTotal: 'Ghi số tổng',
  open: 'Xem tháng',
}

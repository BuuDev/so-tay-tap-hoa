import type { Question } from '../../../composition/shop'
import { displayDate, formatVnd, type Entry } from '../../../domain/revenue'

/** The words of the form for one entry, of the list of entries, and of the box for an amount. */
export const ENTRY_FORM = {
  amount: 'Số tiền bán được',
  method: 'Nhận tiền bằng',
  methodHint: 'Có cả tiền mặt và chuyển khoản thì ghi hai lần, mỗi loại một lần.',
  note: 'Ghi chú',
  noteTitle: 'Ghi chú (không cần cũng được)',
  leftover: 'Số này chưa ghi vào sổ. Bấm "Ghi vào sổ" để lưu.',
  write: 'Ghi vào sổ',
  saveChange: 'Lưu thay đổi',
  cancelChange: 'Thôi',
  noAmount: 'Chưa có số tiền. Hãy gõ số tiền bán được.',
  written: (amount: number, date: string): string => `Đã ghi ${formatVnd(amount)} cho ngày ${displayDate(date)}.`,
  changed: (amount: number, date: string): string =>
    `Đã lưu thay đổi: ${formatVnd(amount)}, ngày ${displayDate(date)}.`,
}

export const ENTRY_LIST = {
  edit: 'Sửa',
  remove: 'Xoá',
  removed: (entry: Entry): string => `Đã xoá ${formatVnd(entry.amount)}, ngày ${displayDate(entry.date)}.`,
  askRemove: (entry: Entry): Question => ({
    title: 'Xoá khoản này?',
    text: `${formatVnd(entry.amount)}, ngày ${displayDate(entry.date)}.`,
    yes: 'Xoá',
    danger: true,
  }),
}

export const AMOUNT = {
  unit: 'đồng',
  empty: 'Bấm vào ô trên để gõ số tiền',
  addZeros: 'Thêm 000',
  clear: 'Xoá số',
  quick: [
    { amount: 100_000, label: '+ 100 nghìn' },
    { amount: 500_000, label: '+ 500 nghìn' },
    { amount: 1_000_000, label: '+ 1 triệu' },
  ],
}

/** Asked before typing that is not in the book yet is thrown away. */
export const UNFINISHED = {
  edit: (before: number, typed: number): Question => ({
    title: 'Số mới chưa lưu',
    text: `Vừa sửa thành ${formatVnd(typed)} nhưng chưa bấm "Lưu thay đổi". Bỏ số mới thì khoản này vẫn giữ số cũ là ${formatVnd(before)}.`,
    yes: 'Bỏ số mới',
    no: 'Quay lại',
    danger: true,
  }),
  added: (amounts: number[]): Question => ({
    title: 'Số này chưa ghi vào sổ',
    text: `Vừa gõ ${amounts.map(formatVnd).join(' và ')} nhưng chưa bấm "Ghi vào sổ". Đóng lại thì số này mất.`,
    yes: 'Bỏ số này',
    no: 'Quay lại',
    danger: true,
  }),
}

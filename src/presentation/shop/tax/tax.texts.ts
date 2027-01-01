import { displayDate } from '../../../domain/revenue'
import { shortVnd } from '../../../domain/shared/words'
import type { ReportStage } from '../../../domain/tax'

export const TAX_TEXTS = {
  revenue: (year: number) => `Doanh thu (tổng tiền bán được) năm ${year}`,
  source:
    'Hướng dẫn viết theo Nghị định 68/2026 (đã sửa bởi Nghị định 141/2026), Thông tư 152/2025 và Thông tư 89/2026, cập nhật tháng 1 năm 2027. eTax Mobile và trang web thuế có thể đổi tên nút; khi màn hình khác với hướng dẫn hoặc quy định thay đổi, hãy hỏi cán bộ thuế phường, xã.',
  copied: (label: string) =>
    `Đã sao chép ${label.toLowerCase()}. Hãy sang eTax Mobile hoặc trang web thuế rồi dán vào ô.`,
  notCopied: 'Không sao chép được. Hãy gõ tay số này.',
  copy: 'Sao chép',
  openSettings: 'Mở Cài đặt',
} as const

export const NEXT_TEXTS = {
  title: 'Việc cần làm tiếp',
  step: (number: number, title: string) => `Bước ${number}: ${title}`,
  open: 'Mở bước này',
} as const

export const LEDGER_TEXTS = {
  title: (year: number) => `Sổ doanh thu năm ${year}`,
  hint: 'In ra đúng mẫu S1a-HKD để ký và lưu giữ. Tệp Excel dùng khi cần gửi số liệu cho người khác xem.',
  print: 'In sổ doanh thu',
  exportExcel: 'Xuất tệp Excel',
  fileTitle: (year: number) => `Doanh thu năm ${year}`,
  downloaded: 'Đã tải tệp Excel về máy này.',
  failed: 'Chưa xuất được tệp Excel. Sổ vẫn còn trên máy này. Hãy bấm "Xuất tệp Excel" lần nữa.',
} as const

export interface StageNotice {
  tone: 'ok' | 'info' | 'warning' | 'error'
  mark: 'sealed' | 'fine' | 'over' | 'clock'
  title: string
  text: string
}

interface StageInput {
  year: number
  threshold: number
  deadline: string
  daysLeft: number
}

/** What each stage of the yearly report means for the person, in one or two lines. */
export const STAGE_NOTICES: Record<ReportStage, (input: StageInput) => StageNotice[]> = {
  reported: ({ year }) => [
    {
      tone: 'ok',
      mark: 'sealed',
      title: `Đã báo xong doanh thu năm ${year}.`,
      text: 'Nhớ giữ sổ đã in và ảnh chụp màn hình đã nộp trong 5 năm.',
    },
  ],
  over: ({ year, threshold }) => [
    {
      tone: 'error',
      mark: 'over',
      title: `Năm ${year} đã vượt ${shortVnd(threshold)} đồng: phải nộp thuế.`,
      text: 'Xem phần "Khi vượt mức phải nộp thuế". Nếu cần, hãy hỏi cán bộ thuế hoặc người làm dịch vụ thuế.',
    },
  ],
  'too-early': ({ year, threshold, deadline }) => [
    underThreshold('Tới nay chưa vượt mức phải nộp thuế.', threshold),
    {
      tone: 'info',
      mark: 'clock',
      title: 'Chưa tới lúc báo.',
      text: `Hết năm ${year} mới báo, từ ngày 01/01 đến hết ngày ${displayDate(deadline)}. Bây giờ cứ ghi sổ đều là được.`,
    },
  ],
  due: ({ threshold, deadline, daysLeft }) => [
    underThreshold(NOTHING_TO_PAY, threshold),
    {
      tone: 'warning',
      mark: 'clock',
      title: `Còn ${daysLeft} ngày. Hạn cuối: ${displayDate(deadline)}.`,
      text: 'Làm lần lượt từng bước ở phần "Các bước báo doanh thu", xong bước nào thì bấm "Đánh dấu đã làm" ở bước đó.',
    },
  ],
  overdue: ({ threshold, deadline }) => [
    underThreshold(NOTHING_TO_PAY, threshold),
    {
      tone: 'warning',
      mark: 'clock',
      title: `Đã quá hạn ${displayDate(deadline)}.`,
      text: 'Vẫn nên nộp ngay. Làm lần lượt từng bước ở phần "Các bước báo doanh thu".',
    },
  ],
}

const NOTHING_TO_PAY = 'Năm này không phải nộp thuế, chỉ cần báo doanh thu (mỗi năm một lần).'

function underThreshold(title: string, threshold: number): StageNotice {
  const text = `Cả năm bán được từ ${shortVnd(threshold)} đồng trở xuống thì không phải nộp thuế giá trị gia tăng và thuế thu nhập cá nhân.`
  return { tone: 'ok', mark: 'fine', title, text }
}

const percent = (rate: number) => rate.toLocaleString('vi-VN')

export const OVER_TEXTS = {
  title: 'Khi vượt mức phải nộp thuế',
  vat: (rate: number) => `Thuế giá trị gia tăng (${percent(rate)}% doanh thu)`,
  pit: (rate: number) => `Thuế thu nhập cá nhân (${percent(rate)}% phần vượt)`,
  estimateBefore: 'Ước chừng phải nộp',
  estimateAfter: 'cho cả năm. Đây là số tính nhẩm để biết trước, số chính thức do tờ khai tính.',
  crossed: (quarter: number) => `Doanh thu vượt mức trong quý ${quarter}. Từ quý đó phải khai thuế theo từng quý.`,
  duties: [
    'Hết mỗi quý, nộp tờ khai mẫu 01/CNKD. Hạn cuối là ngày cuối cùng của tháng ngay sau quý đó.',
    'Phải dùng hoá đơn điện tử. Hạn đăng ký là 30 ngày, tính từ ngày cuối của quý vượt mức.',
    'Sổ phải chuyển sang mẫu S2a-HKD. Ứng dụng này chưa in được mẫu đó.',
  ],
} as const

export const STEPS_TEXTS = {
  title: 'Các bước báo doanh thu',
  progress: (done: number, all: number) => `Xong ${done}/${all} bước`,
  notForOver:
    'Các bước này dành cho năm không vượt mức. Năm đã vượt mức thì làm theo phần "Khi vượt mức phải nộp thuế".',
  onlyForYou: 'Đánh dấu chỉ để tự theo dõi đã làm tới đâu, không gửi gì cho cơ quan thuế.',
  openYear: 'Mở màn Năm để ghi bù',
  showFields: 'Xem từng ô của tờ khai điền gì',
  done: 'Đã làm xong bước này',
  markDone: 'Đánh dấu đã làm',
} as const

export const FIELDS_TEXTS = {
  title: 'Từng ô của tờ khai điền gì',
  onlineSales:
    'Có bán thêm trên mạng (sàn thương mại điện tử, Facebook, Zalo…) thì bảng này chưa đủ. Hãy hỏi cán bộ thuế phường, xã.',
  forWhom: (threshold: number) =>
    `Bảng này dành cho tờ khai mẫu 01/TKN-CNKD của cửa hàng tạp hoá bán tại một chỗ, cả năm không quá ${shortVnd(threshold)} đồng. Mỗi ô có một nhãn cho biết phải làm gì.`,
  notForOver: 'Năm này đã vượt mức nên bảng này không còn đúng: phải khai thuế theo quý bằng mẫu 01/CNKD.',
  unsure:
    'Hai ô (3) và (6): nếu chưa chắc, hoặc màn hình báo lỗi ở hai ô này, hãy hỏi cán bộ thuế phường, xã trước khi nộp.',
} as const

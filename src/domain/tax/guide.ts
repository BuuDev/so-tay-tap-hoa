import { displayDate } from '../shared/dates'
import { formatNumber } from '../shared/money'
import { declarationDeadline } from './rules'

export interface GuideValue {
  label: string
  /** What is shown. */
  text: string
  /** What goes to the clipboard: digits only for money, so it pastes cleanly into the tax form. */
  copy: string
}

export interface GuideStep {
  id: string
  title: string
  /** Why this step exists, in plain words. */
  why: string
  /** What to do, in order. Text inside «» is the exact wording of a button or menu on the tax app. */
  todo: string[]
  values?: GuideValue[]
}

export interface GuideInput {
  year: number
  total: number
  taxCode: string
  /** Months 1..12 with nothing written. */
  emptyMonths: number[]
}

/** The id of the step that means "the report has been sent"; ticking it stops the reminders. */
export const DONE_STEP = 'done'

/**
 * Reporting a year's revenue on eTax Mobile for a household selling goods with revenue at or under
 * the threshold: form 01/TKN-CNKD (Thông tư 89/2026/TT-BTC), book S1a-HKD (Thông tư 152/2025/TT-BTC).
 */
export function revenueNoticeGuide(input: GuideInput): GuideStep[] {
  const { year, total, taxCode, emptyMonths } = input
  const money: GuideValue = {
    label: `Tổng doanh thu năm ${year}`,
    text: `${formatNumber(total)} đồng`,
    copy: String(total),
  }
  return [
    {
      id: 'book',
      title: 'Xem sổ đã ghi đủ 12 tháng chưa',
      why: 'Con số báo cho thuế là tổng tiền bán hàng của cả năm, nên tháng nào còn trống phải ghi bù trước.',
      todo:
        emptyMonths.length === 0
          ? ['Sổ đã có số của đủ 12 tháng. Xem lại bảng tổng ở màn Năm một lượt cho chắc.']
          : [
              `Còn trống: ${emptyMonths.map((m) => `tháng ${m}`).join(', ')}.`,
              'Vào màn Năm, bấm "Chép sổ tay" ở từng tháng còn trống để chép lại từng ngày. Không có số từng ngày thì bấm "Ghi số tổng" và gõ tổng của cả tháng.',
              'Tháng nào cửa hàng nghỉ thật thì để trống.',
            ],
    },
    {
      id: 'prepare',
      title: 'Chuẩn bị trước khi mở eTax Mobile',
      why: 'Có đủ các thứ này trong tay thì làm một lần là xong, không bị dừng giữa chừng.',
      todo: [
        'Điện thoại đã cài ứng dụng eTax Mobile của ngành thuế.',
        'Tài khoản để đăng nhập: tài khoản VNeID, hoặc tài khoản thuế điện tử (mã số thuế và mật khẩu).',
        'Điện thoại đang dùng số đã đăng ký với thuế, để nhận mã xác nhận (OTP) gửi qua tin nhắn.',
        'Chưa có tài khoản, quên mật khẩu hoặc không rõ số đã đăng ký thì hãy hỏi cán bộ thuế phường, xã trước khi làm tiếp.',
        'Mã số thuế của hộ kinh doanh và con số tổng doanh thu ở dưới đây.',
      ],
      values: [
        {
          label: 'Mã số thuế',
          text: taxCode || 'Chưa ghi mã số thuế.',
          copy: taxCode,
        },
        money,
      ],
    },
    {
      id: 'open',
      title: 'Mở eTax Mobile và tìm đúng tờ khai',
      why: 'Tờ phải nộp tên là «Thông báo doanh thu», mẫu số 01/TKN-CNKD. Trong eTax Mobile, tờ này nằm ở mục «Khai thuế».',
      todo: [
        'Mở eTax Mobile và đăng nhập.',
        'Chọn «Hộ, cá nhân kinh doanh».',
        'Chọn «Chính thức», rồi bấm «Tiếp tục».',
        'Chọn «Khai thuế».',
        'Chọn «Thông báo doanh thu (Doanh thu năm từ 1 tỷ trở xuống)/Tờ khai năm/Đề nghị hoàn». Có bản eTax Mobile ghi tên mục này là «Tờ khai doanh thu năm đối với hộ, cá nhân kinh doanh (01/TKN-CNKD TT89/2026)».',
        'Nếu hiện hộp «Chọn thủ tục hành chính», chọn dòng «1.011022 – Khai thuế/Thông báo doanh thu đối với hộ kinh doanh, cá nhân kinh doanh», rồi bấm «Đồng ý».',
      ],
    },
    {
      id: 'period',
      title: 'Chọn năm cần báo',
      why: 'Thuế cần biết đây là số của năm nào và cửa hàng bán theo cách nào.',
      todo: [
        '«Loại tờ khai»: chọn «Chính thức».',
        `«Loại kỳ tính thuế»: chọn «Kỳ năm». «Kỳ tính thuế»: gõ năm ${year}. Bấm «Tiếp tục».`,
        'Chọn đối tượng kê khai: dòng hộ kinh doanh có doanh thu năm từ 01 tỷ đồng trở xuống.',
        'Chọn hoạt động kinh doanh: dòng «có địa điểm kinh doanh cố định» (bán tại cửa hàng). Bấm «Đồng ý».',
      ],
    },
    {
      id: 'fill',
      title: 'Gõ số doanh thu',
      why: 'Cả tờ khai chỉ cần một con số: tổng tiền bán hàng của cả năm, gõ vào hai ô. Không phải tách theo tháng, không phải tách tiền mặt hay chuyển khoản, và không phải tự tính thuế.',
      todo: [
        'Bấm «+ Kê khai doanh thu» ở dòng hoạt động có địa điểm kinh doanh cố định.',
        'Ô «Nhóm ngành nghề kinh doanh»: chọn «Phân phối, cung cấp hàng hóa».',
        'Ô «Tổng doanh thu thuế GTGT»: gõ con số dưới đây.',
        'Ô «Doanh thu thuế thu nhập cá nhân»: gõ lại cùng con số đó.',
        'Các ô còn lại để trống, rồi bấm «Thêm». Chưa rõ ô nào thì bấm "Xem từng ô của tờ khai điền gì".',
      ],
      values: [money],
    },
    {
      id: 'send',
      title: 'Nộp tờ khai',
      why: 'Phải bấm nộp và xác nhận bằng mã gửi về điện thoại thì thuế mới nhận được.',
      todo: [
        'Xem lại con số một lần nữa, rồi bấm «Tiếp tục».',
        'Hệ thống thuế hỏi về các loại thuế khác (tiêu thụ đặc biệt, tài nguyên, bảo vệ môi trường): tạp hoá không có, bấm «Tiếp tục».',
        'Bấm «Nộp tờ khai».',
        'Trước khi nộp, ở màn «Chi tiết tờ khai» bấm «Tải về» hoặc «Chia sẻ» để giữ một bản tờ khai.',
        'Gõ mã xác nhận vừa gửi về tin nhắn điện thoại, rồi bấm «Xác nhận».',
        'Chụp lại màn hình báo đã nộp thành công và giữ ảnh đó. Thuế không gửi lại giấy kết quả nào cho thủ tục này.',
        'Muốn xem lại tờ đã nộp: vào «Khai thuế», bấm «Tra cứu hồ sơ khai thuế».',
      ],
    },
    {
      id: 'ledger',
      title: 'In sổ doanh thu, ký tên và lưu giữ',
      why: 'Thuế không thu sổ, nhưng hộ kinh doanh phải có sổ doanh thu mẫu S1a-HKD và giữ ít nhất 5 năm để khi được hỏi thì đưa ra.',
      todo: [
        `Bấm nút "In sổ doanh thu" ở phần "Sổ doanh thu năm ${year}". Việc này làm trên máy tính có máy in thì tiện hơn.`,
        'Ký và ghi rõ họ tên ở cuối sổ.',
        'Giữ sổ cùng ảnh chụp màn hình đã nộp.',
      ],
    },
    {
      id: DONE_STEP,
      title: `Đánh dấu đã báo xong doanh thu năm ${year}`,
      why: `Nộp xong thì bấm "Đánh dấu đã làm", để ứng dụng thôi nhắc. Hạn cuối là ngày ${displayDate(declarationDeadline(year))}.`,
      todo: [],
    },
  ]
}

export interface Term {
  term: string
  meaning: string
}

/** The words the tax app uses, in everyday language. */
export const GLOSSARY: Term[] = [
  {
    term: 'Doanh thu',
    meaning:
      'Toàn bộ tiền bán hàng thu được, chưa trừ tiền nhập hàng hay chi phí nào. Tính cả tiền mặt lẫn chuyển khoản, và cả khoản bán chịu chưa thu.',
  },
  {
    term: 'Mức phải nộp thuế (trên 1 tỷ đồng)',
    meaning:
      'Cả năm bán được từ 1 tỷ đồng trở xuống thì không phải nộp thuế giá trị gia tăng và thuế thu nhập cá nhân, chỉ phải báo doanh thu.',
  },
  {
    term: 'Thông báo doanh thu (mẫu 01/TKN-CNKD)',
    meaning:
      'Tờ khai mỗi năm nộp một lần để báo cho thuế biết cả năm bán được bao nhiêu. Hạn là ngày 31 tháng 1 năm sau.',
  },
  {
    term: 'Sổ doanh thu (mẫu S1a-HKD)',
    meaning: 'Cuốn sổ ghi ngày nào bán được bao nhiêu. Ứng dụng này chính là cuốn sổ đó, in ra được đúng mẫu.',
  },
  {
    term: 'Mã số thuế',
    meaning:
      'Dãy số thuế cấp cho hộ kinh doanh, in trên giấy chứng nhận đăng ký thuế. Với cá nhân thường là số căn cước.',
  },
  { term: 'eTax Mobile', meaning: 'Ứng dụng trên điện thoại của ngành thuế, dùng để nộp tờ khai và nộp tiền thuế.' },
  {
    term: 'VNeID',
    meaning: 'Ứng dụng căn cước điện tử của Bộ Công an. Dùng tài khoản này đăng nhập được vào eTax Mobile.',
  },
  {
    term: 'Mã xác nhận (OTP)',
    meaning:
      'Dãy số gửi về tin nhắn điện thoại, dùng một lần để xác nhận chính mình đang nộp. Không đưa mã này cho ai.',
  },
  { term: 'Kỳ tính thuế', meaning: 'Khoảng thời gian của con số đang báo. Ở đây là cả một năm.' },
  { term: 'Nhóm ngành nghề', meaning: 'Loại hình buôn bán. Tạp hoá là phân phối, cung cấp hàng hoá.' },
  {
    term: 'Thuế GTGT',
    meaning: 'Thuế giá trị gia tăng. Bán hàng hoá thì tính 1% trên doanh thu, chỉ khi cả năm vượt mức phải nộp thuế.',
  },
  {
    term: 'Thuế TNCN',
    meaning: 'Thuế thu nhập cá nhân. Bán hàng hoá thì tính 0,5% trên phần doanh thu vượt mức phải nộp thuế.',
  },
  {
    term: 'Thông báo tài khoản (mẫu 01/BK-STK)',
    meaning:
      'Tờ báo cho thuế biết số tài khoản ngân hàng, ví điện tử dùng để nhận tiền bán hàng. Mở thêm hay đổi tài khoản thì báo lại.',
  },
]

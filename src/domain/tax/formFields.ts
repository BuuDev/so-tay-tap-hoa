import { formatNumber } from '../shared/money'
import type { GuideValue } from './guide'

/** What to do with a box: type a figure, pick from a list, leave it to the system, or leave it empty. */
export type FieldAction = 'type' | 'choose' | 'auto' | 'skip'

export const ACTION_LABEL: Record<FieldAction, string> = {
  type: 'Gõ số',
  choose: 'Chọn',
  auto: 'Hệ thống tự điền',
  skip: 'Bỏ trống',
}

export interface FormField {
  /** The code printed on the form: "[01]", "(2)", "Mục B"... */
  code: string
  /** The name of the box as the form prints it. */
  name: string
  action: FieldAction
  /** What to put there, in plain words. */
  what: string
  value?: GuideValue
}

export interface FormSection {
  title: string
  note?: string
  fields: FormField[]
}

/**
 * Every box of form 01/TKN-CNKD (Thông tư 89/2026/TT-BTC) for a grocery with one fixed shop and a
 * year's revenue at or under the threshold, which only reports revenue and declares no tax.
 */
export function formFieldGuide(input: { year: number; total: number; taxCode: string }): FormSection[] {
  const { year, total, taxCode } = input
  const money: GuideValue = {
    label: `Tổng doanh thu năm ${year}`,
    text: `${formatNumber(total)} đồng`,
    copy: String(total),
  }
  return [
    {
      title: 'Phần đầu tờ khai',
      fields: [
        {
          code: 'Đối tượng',
          name: 'Chọn đối tượng kê khai',
          action: 'choose',
          what: 'Đánh dấu dòng đầu tiên: «Hộ kinh doanh, cá nhân kinh doanh có doanh thu năm từ 01 tỷ đồng trở xuống». Các dòng khác để trống.',
        },
        {
          code: '[01]',
          name: 'Kỳ tính thuế',
          action: 'choose',
          what: `«Loại kỳ tính thuế» chọn «Kỳ năm», rồi gõ năm ${year}. Hai ô «6 tháng đầu năm» và «6 tháng cuối năm» chỉ dành cho hộ mới mở, để trống.`,
        },
        {
          code: '[02]',
          name: 'Lần đầu',
          action: 'choose',
          what: '«Loại tờ khai» chọn «Chính thức». Đây là lần nộp đầu tiên của năm này.',
        },
        {
          code: '[03]',
          name: 'Bổ sung lần thứ',
          action: 'skip',
          what: 'Chỉ dùng khi đã nộp rồi mà phát hiện sai, phải nộp lại để sửa.',
        },
        {
          code: '[04] [05]',
          name: 'Người nộp thuế, Mã số thuế',
          action: 'auto',
          what: 'Hệ thống thuế hiện sẵn theo tài khoản đăng nhập. Chỉ cần nhìn lại xem đúng tên và mã số thuế của mình chưa.',
          value: taxCode ? { label: 'Mã số thuế', text: taxCode, copy: taxCode } : undefined,
        },
        {
          code: '[06] [07]',
          name: 'Tổ chức, cá nhân kê khai thay; đại lý thuế',
          action: 'skip',
          what: 'Mình tự kê khai nên không điền. Nếu hệ thống thuế hỏi, chọn «NNT tự kê khai» (người nộp thuế tự kê khai).',
        },
        {
          code: 'Hoạt động',
          name: 'Chọn hoạt động kinh doanh cần kê khai',
          action: 'choose',
          what: 'Đánh dấu dòng 1: «Hoạt động sản xuất, kinh doanh hàng hóa, cung cấp dịch vụ có địa điểm kinh doanh cố định». Không bán trên mạng thì không đánh dấu dòng nền tảng thương mại điện tử.',
        },
      ],
    },
    {
      title: 'Mục A. Xác định nghĩa vụ thuế GTGT, TNCN',
      note: 'Đây là bảng làm nhiều người rối nhất. Với cửa hàng bán cả năm chưa vượt mức phải nộp thuế thì chỉ phải chọn một ô và gõ hai ô; mọi ô «số thuế» hệ thống thuế tự để số 0, không phải tự tính thuế.',
      fields: [
        {
          code: '(1)',
          name: 'Nhóm ngành nghề',
          action: 'choose',
          what: 'Chọn «Phân phối, cung cấp hàng hóa». Bên cạnh có ghi tỷ lệ thuế GTGT 1%, TNCN 0,5%: đó chỉ là tỷ lệ của nhóm ngành, không có nghĩa là mình phải nộp.',
        },
        {
          code: '(2)',
          name: 'Tổng doanh thu (phần thuế GTGT)',
          action: 'type',
          what: 'Gõ tổng tiền bán hàng của cả năm. Trên điện thoại ô này tên là «Tổng doanh thu thuế GTGT».',
          value: money,
        },
        {
          code: '(3)',
          name: 'Trong đó: doanh thu không chịu thuế GTGT',
          action: 'skip',
          what: 'Dành cho mặt hàng thuộc diện không chịu thuế theo luật. Tạp hoá thông thường không tách riêng phần này.',
        },
        {
          code: '(4)',
          name: 'Trong đó: doanh thu chịu thuế suất 0%',
          action: 'skip',
          what: 'Dành cho hàng xuất khẩu. Tạp hoá không có.',
        },
        {
          code: '(5)',
          name: 'Số thuế GTGT phải nộp',
          action: 'auto',
          what: 'Ô màu xám, không gõ được. Hệ thống thuế để số 0.',
        },
        {
          code: '(6)',
          name: 'Doanh thu chịu thuế (phần thuế TNCN)',
          action: 'type',
          what: 'Gõ lại đúng con số tổng doanh thu ở ô (2). Trên điện thoại ô này tên là «Doanh thu thuế thu nhập cá nhân».',
          value: money,
        },
        {
          code: '(7)',
          name: 'Doanh thu được trừ để xác định doanh thu tính thuế',
          action: 'auto',
          what: 'Hệ thống thuế tự hiện sau khi gõ ô (6). Không cần sửa.',
        },
        {
          code: '(8)',
          name: 'Số thuế TNCN phải nộp',
          action: 'auto',
          what: 'Ô màu xám, không gõ được. Hệ thống thuế để số 0.',
        },
        {
          code: '(9) (10)',
          name: 'Số tiền người nộp thuế trực tiếp nộp vào ngân sách: GTGT, TNCN',
          action: 'skip',
          what: `Để trống nếu trong năm ${year} chưa nộp đồng thuế nào. Nếu trong năm đã lỡ nộp thuế GTGT hay TNCN thì gõ đúng số đã nộp vào đây, hệ thống thuế sẽ tính ra số nộp thừa để được hoàn lại hoặc trừ cho năm sau.`,
        },
        {
          code: '(11) (12)',
          name: 'Số tiền do tổ chức khấu trừ, nộp thay: GTGT, TNCN',
          action: 'skip',
          what: 'Chỉ dành cho người bán trên sàn thương mại điện tử bị sàn trừ thuế thay. Bán tại cửa hàng thì không có.',
        },
        {
          code: '(13) (14)',
          name: 'Số thuế phải nộp thêm: GTGT, TNCN',
          action: 'auto',
          what: 'Hệ thống thuế tự tính, ra số 0.',
        },
        {
          code: '(15) (16)',
          name: 'Số thuế nộp thừa: GTGT, TNCN',
          action: 'auto',
          what: 'Hệ thống thuế tự tính. Ra số 0 nếu ô (9), (10) để trống.',
        },
        {
          code: '[13]',
          name: 'Tổng cộng',
          action: 'auto',
          what: 'Hệ thống thuế tự cộng các dòng. Nhìn lại thấy tổng doanh thu đúng bằng con số của mình là được.',
        },
        {
          code: '[14] đến [21]',
          name: 'Giảm thuế do thiên tai, dịch bệnh; thuế còn phải nộp; cho thuê bất động sản',
          action: 'skip',
          what: 'Không liên quan tới cửa hàng chỉ báo doanh thu. Hệ thống thuế để số 0.',
        },
      ],
    },
    {
      title: 'Các mục còn lại',
      fields: [
        {
          code: 'Mục B',
          name: 'Kê khai thuế tiêu thụ đặc biệt',
          action: 'skip',
          what: 'Hệ thống thuế hỏi có phát sinh thuế tiêu thụ đặc biệt không: không đánh dấu, bấm «Tiếp tục». Thuế này do nơi sản xuất, nhập khẩu nộp, không phải cửa hàng bán lẻ.',
        },
        {
          code: 'Mục C',
          name: 'Kê khai thuế tài nguyên, bảo vệ môi trường, phí bảo vệ môi trường',
          action: 'skip',
          what: 'Không đánh dấu, bấm «Tiếp tục». Chỉ dành cho nơi khai thác tài nguyên.',
        },
        {
          code: 'Mục D',
          name: 'Hỗ trợ thông tin nộp thuế',
          action: 'auto',
          what: 'Vì không phải nộp thuế nên hệ thống thuế hiện «Không có thông tin nộp thuế». Bấm «Tiếp tục».',
        },
        {
          code: 'Mục E',
          name: 'Đề nghị xử lý khoản nộp thừa',
          action: 'skip',
          what: 'Chỉ điền khi ô (15), (16) có số nộp thừa và muốn được hoàn tiền hoặc trừ cho năm sau.',
        },
      ],
    },
  ]
}

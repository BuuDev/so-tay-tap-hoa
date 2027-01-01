/** One line of a list; `lead` is the part in bold in front. */
export interface Note {
  lead?: string
  text: string
}

export const COMPUTER_TITLE = 'Làm trên máy tính thay cho điện thoại'
export const OTHER_TITLE = 'Những việc khác cần biết'
export const GLOSSARY_TITLE = 'Giải thích các chữ khó hiểu'

/** Text inside «» is the exact wording of a button or menu on the tax site. */
export const computerNotes = (year: number): Note[] => [
  { text: 'Mở trang dichvucong.gdt.gov.vn, bấm «Đăng nhập».' },
  { text: 'Chọn «Đăng nhập bằng tài khoản định danh điện tử» (VNeID), rồi chọn «Cá nhân».' },
  { text: 'Chọn «Hộ, cá nhân kinh doanh»; ở cột «Chính thức» bấm «Tiếp tục».' },
  {
    text: 'Vào «Khai Thuế», chọn «Thông báo doanh thu (Doanh thu năm từ 1 tỷ trở xuống)/Tờ khai năm/Đề nghị hoàn».',
  },
  { text: `Chọn «Kê khai trực tuyến», bấm «Tiếp tục». Chọn loại kỳ tính thuế là năm, năm ${year}.` },
  { text: 'Chọn hoạt động kinh doanh, gõ tổng doanh thu như ở bước 5.' },
  {
    text: 'Bấm «Tiếp tục» qua phần các thuế khác, kiểm tra lại, gõ mã trong hình, rồi gõ mã xác nhận (OTP) để nộp.',
  },
]

export const OTHER_NOTES: Note[] = [
  {
    lead: 'Tài khoản ngân hàng:',
    text: 'tài khoản hay ví điện tử dùng nhận tiền bán hàng phải báo cho thuế (mẫu 01/BK-STK). Mở thêm hoặc đổi tài khoản thì báo lại.',
  },
  { lead: 'Lệ phí môn bài:', text: 'đã bỏ từ năm 2026, không phải nộp.' },
  {
    lead: 'Nộp rồi mới thấy sai:',
    text: 'nộp lại tờ khai cho đúng năm đó dưới dạng khai bổ sung, ghi lần bổ sung thứ mấy ở ô [03] và sửa con số sai.',
  },
  { lead: 'Nộp trễ hạn:', text: 'có thể bị phạt tiền, nên làm trước ngày 31 tháng 1.' },
  { lead: 'Hoá đơn điện tử:', text: 'không bắt buộc khi cả năm bán từ 1 tỷ đồng trở xuống.' },
  { lead: 'Giữ sổ:', text: 'ít nhất 5 năm, bản giấy hoặc bản trên máy đều được.' },
]

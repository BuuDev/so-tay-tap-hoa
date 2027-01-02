---
paths:
  - "src/presentation/**"
  - "src/domain/tax/**"
  - "index.html"
  - "admin.html"
  - "README.md"
---

# Bảng từ và danh sách thay chữ — Sổ doanh thu

Số dòng lấy ngày 2027-01-02 trên nhánh `chuan-hoa-giao-dien`, kể cả phần chưa commit. Dòng lệch thì tìm theo cột
"Tìm". Cột "Thay bằng" là chữ nguyên văn; phần in nghiêng là việc phải làm, không phải chữ trên màn.

## A. Đã chốt ngày 2027-01-02

1. **Giữ giọng mộc hiện tại**: "Gõ", "Ghi", "Không", "Thôi", "Lấy lại", "Chép sổ tay", câu nhắc mở đầu bằng "Hãy…".
   Không đổi sang "Nhập", "Huỷ", "Hoàn tác", "sổ giấy". Chỉ sửa chỗ sai rõ hoặc lệch bảng.
2. Lưu lên tài khoản = **lưu trữ**. Xuất tệp để giữ = **Sao lưu ra tệp** / **Khôi phục từ tệp**.
3. Phần sao lưu ra tệp:
   - Đang đăng nhập và không bị khoá: gập trong `<details>` ở cuối Cài đặt, không nút xanh lớn, không nhắc.
   - Chưa có tài khoản, đã đăng xuất hoặc bị khoá: mở sẵn. Khung nhắc ở Hôm nay giữ điều kiện cũ.
   - Chưa sao lưu lần nào thì không nói "đã lâu".
   - Hỏi lại trước khi khôi phục.
4. Quên mật khẩu, chưa có tài khoản, bị khoá: chỉ ghi **"liên hệ người quản trị"**, không hiện số liên hệ.
5. Tên app: **"Sổ doanh thu"**, bỏ "tạp hoá" khỏi tên. Phần hướng dẫn thuế vẫn nói rõ là cho cửa hàng tạp hoá.
6. Nơi bán hàng: **"cửa hàng"** ở cả app và trang quản trị, bỏ "tiệm".
7. **Bỏ** khung cuối màn Cài đặt (lặp ý phần Tài khoản).
8. Nút "Lưu trữ ngay" chỉ hiện khi còn thay đổi chưa lưu trữ.

## B. Bảng từ dùng chung

| Khái niệm | Tên dùng trên màn | Không dùng |
|---|---|---|
| Lưu sổ lên tài khoản | lưu trữ; lần đầu nhắc: "lưu trữ trên tài khoản" | cất, lên mạng, đồng bộ, máy chủ |
| – xong / đang chạy | Đã lưu trữ / Đang lưu trữ… | |
| – còn sót | Còn 3 thay đổi chưa lưu trữ trên tài khoản | chỗ mới ghi, khoản (bộ đếm gồm cả khoản đã xoá và thông tin cửa hàng) |
| – không lưu được | Chưa lưu trữ được | "ứng dụng sẽ tự thử lại" (chỉ tự lưu khi có mạng lại, mở lại ứng dụng hoặc ghi thêm) |
| – chỉ mới ghi trên máy | chỉ mới có trên máy này | "chưa được lưu trữ" đứng một mình |
| – không còn gì chờ, chỉ chưa kết nối | Chưa kết nối được tài khoản | |
| – bị khoá | Tài khoản đang bị khoá; nhãn ở trang quản trị: Đang dùng / Đang khoá | Đã khoá (làm nhãn trạng thái) |
| Đưa sổ trên máy vào tài khoản | Thêm sổ trên máy này vào tài khoản | đưa, gộp |
| Lưu trên máy | trên máy này; "Đã lưu…" cho cài đặt | nằm trong máy |
| Giữ một bản ngoài app | Sao lưu ra tệp / Khôi phục từ tệp / tệp sao lưu; tên phần: Sao lưu và khôi phục sổ | gửi sổ, nhận sổ |
| Tệp cho người khác đọc | Xuất tệp Excel | |
| Nơi bán hàng | cửa hàng | tiệm |
| Tên của nơi bán | Tên cửa hàng (cả Cài đặt và trang quản trị) | Tên hộ kinh doanh (làm nhãn ô) |
| Tên pháp lý | hộ kinh doanh (chỉ ở phần thuế và bản in) | |
| Dữ liệu | sổ | |
| Phần mềm | ứng dụng | sổ ("sổ có bản mới") |
| Sổ giấy | sổ tay | sổ giấy; "sổ" đứng một mình khi nói sổ giấy |
| Một lần ghi tiền | khoản ("số" chỉ cho con số đang gõ) | chỗ, mục, dòng |
| Hình thức trả | Tiền mặt / Chuyển khoản; nhãn: Nhận tiền bằng | Khách trả bằng; Mặt, Khoản |
| Tổng tiền một ngày / một tháng | Cả ngày / Cả tháng | Cộng ngày, Cộng cả tháng |
| Ghi / Lưu / Gõ | Ghi = đưa khoản vào sổ; Lưu = sửa khoản, cài đặt; Gõ = bấm phím | nhập |
| Xoá / Bỏ | Xoá = thứ đã ghi; Bỏ = dấu đã đánh, số chưa ghi, phần vừa khôi phục | |
| Đóng / Không / Quay lại / Thôi | Đóng khung; Không = trả lời câu hỏi; Quay lại = về chỗ vừa rời, không mất gì (gõ tiếp, hoặc về màn trước); Thôi = không sửa nữa; Để sau = chưa làm việc vừa được khuyên | Huỷ |
| Lấy lại sau khi xoá hoặc sửa | Lấy lại | Hoàn tác |
| Bỏ những gì tệp vừa đưa vào sổ | Bỏ phần vừa khôi phục | Lấy lại sổ cũ (người đổi máy tưởng "sổ cũ" là sổ trong tệp) |
| Ngày không bán | Nghỉ bán; nút hẹp: Nghỉ / Bỏ nghỉ | Hôm đó nghỉ, không bán |
| Một số cho cả tháng | số tổng cả tháng; nút: Ghi / Sửa / Xoá số tổng | số tổng ghi bù, Ghi tổng |
| Ghi cho tháng còn trống | ghi bù (chỉ nói về việc này, không làm tên nút) | |
| Bảng giải thích tờ khai | Từng ô của tờ khai điền gì; nút mở: Xem từng ô của tờ khai điền gì | Tờ khai 01/TKN-CNKD (làm tên phần) |
| Số phải báo cho thuế | Doanh thu (tổng tiền bán được); ở màn Năm: Tổng tiền bán được cả năm | |
| Việc thuế hằng năm | màn Kê khai; việc: báo doanh thu; "nộp thuế" chỉ khi vượt mức | báo thuế |
| Mức 1 tỷ đồng | mức phải nộp thuế | ngưỡng, mức chịu thuế, mức của thuế |
| Phần dành cho năm vượt mức | Khi vượt mức phải nộp thuế | Khi vượt mức 1 tỷ đồng |
| Các bước báo doanh thu | Bước 3; nút: Đánh dấu đã làm; nhãn: Xong 3/8 bước | Xong 3 trên 8 |
| Mã gửi qua tin nhắn | mã xác nhận (OTP) ở lần đầu, sau đó: mã xác nhận | mã OTP |
| Ứng dụng, trang web của thuế | hệ thống thuế (gọi chung); eTax Mobile (khi chỉ riêng ứng dụng) | ứng dụng thuế, máy |
| Chép từ sổ tay vào app | Chép sổ tay | Chép sổ |
| Phần hướng dẫn ở màn Chép sổ tay | Cách chép (gõ theo nghìn đồng) / (gõ đủ số đồng); ô chọn bên trong: Cách gõ số | Cách gõ số (làm tên cả phần) |
| Số trong ứng dụng so với sổ tay, trên nhãn | Khớp sổ tay / Nhiều hơn sổ tay … / Ít hơn sổ tay …; "lệch" chỉ dùng khi câu sau nói rõ bên nào nhiều hơn | Lệch sổ tay |
| Chép vào bộ nhớ tạm để dán | Sao chép | Chép |
| Màn hình chính | Thêm ứng dụng vào màn hình chính (trích nút iPhone: "Thêm vào Màn hình chính") | đưa sổ ra |
| Các việc với một cửa hàng (quản trị) | Thao tác | |
| Thứ tự danh sách (quản trị) | Sắp xếp theo; chưa chọn cột nào: Thứ tự ban đầu; chiều: Tăng dần / Giảm dần, Mới nhất trước / Cũ nhất trước | Chưa sắp xếp |
| Tài khoản không có số điện thoại | tài khoản vừa đăng nhập / tài khoản khác / tài khoản cũ | câu để trống chỗ của số |
| Ba tháng | Quý 1, dòng nhỏ: tháng 1 đến 3 | |
| Tổng ứng dụng cộng được, khi so với sổ tay | tổng trong ứng dụng | bảng trên |
| Người cấp tài khoản | người quản trị | người cài ứng dụng |
| Màn đăng nhập (để sổ được lưu trữ trên tài khoản, đổi máy vẫn còn) | tên màn và nút: Đăng nhập; máy đã có tài khoản thì nút mở màn: Đăng nhập lại | Đăng nhập tài khoản, Vào sổ |
| Máy có tài khoản nhưng chưa đăng nhập | Máy này đã đăng xuất (Hôm nay và thẻ Tài khoản) | hết phiên, mất kết nối |
| Cho thấy chữ của mật khẩu | Hiện mật khẩu | Hiện mật khẩu đang gõ |
| Chính tả | hoá, xoá, khoá; giữ "hóa" khi trích tờ khai | |

## C. Quy tắc giọng

- **Lỗi: chuyện gì xảy ra, rồi làm gì tiếp.** "Không lưu được. Bộ nhớ của máy đã đầy…" → "Không lưu được… Hãy xoá bớt
  ảnh hoặc video rồi thử lại."
- **Luôn nói sổ ở đâu: "trên máy này" hay "trên tài khoản".** "Sổ vẫn còn trong máy" → "Sổ vẫn còn trên máy này".
- **Câu cảnh báo chưa lưu trữ phải nói rõ số đang ở đâu:** "chỉ mới có trên máy này" hoặc "chưa lưu trữ trên tài khoản".
  Không để "chưa được lưu trữ" đứng một mình, vì người đọc tưởng số vừa ghi đã mất.
- **Không giả định hoàn cảnh.** "Nên nhờ con giúp" → "Nếu cần, hãy hỏi cán bộ thuế". Không "con", "mẹ", "cháu".
- **Tên nút của ứng dụng đặt trong "…", đúng từng chữ trên nút.** Bấm Ghi vào sổ → Bấm "Ghi vào sổ". Dấu «…» chỉ dành
  cho chữ trên eTax Mobile và trang web thuế.
- **Tiền:** "1.250.000 đ" sau con số; "đồng" trong câu ("1 tỷ đồng"). Danh sách hiện đủ số, không rút gọn.
- **Ngày giờ:** 05/03/2027; "Thứ năm, ngày 5 tháng 3"; 20 giờ 30. Trang quản trị: 05/03/2027 20:30.

## D. Danh sách thay chữ

### `src/presentation/components/AccountCard.vue`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 28 | `Hãy hỏi người cài ứng dụng. Sổ trên máy` | Tài khoản này đang bị khoá. Hãy liên hệ người quản trị. Sổ vẫn còn trên máy này và vẫn ghi được. |
| 31 | `nhờ người cài ứng dụng xem giúp` | Chưa làm được. Đợi vài phút rồi bấm lại. Nếu vẫn không được, hãy liên hệ người quản trị. Sổ trên máy này không mất. |
| 36 | `Khi muốn cất lên mạng` | Sổ trên máy này vẫn giữ nguyên. Khi muốn lưu trữ trên tài khoản, hãy bấm "Đăng nhập". |
| 37 | `Chưa lấy được sổ từ mạng` | Chưa lấy được sổ từ tài khoản. Hãy xem lại Wi-Fi hoặc 4G rồi bấm "Đăng nhập". |
| 38 | `Máy không lưu được sổ` | Không lưu được sổ vào máy này, có thể bộ nhớ đã đầy. Hãy xoá bớt ảnh hoặc video rồi bấm "Đăng nhập". |
| 58 | `Sổ cũ còn chỗ chưa cất lên mạng` | Đổi tài khoản khi sổ cũ chưa lưu trữ xong? |
| 59 | `chỗ mới ghi của số điện thoại` | Còn ${waiting.value} thay đổi của số điện thoại ${old} chưa lưu trữ. Tốt nhất là bấm "Không", đăng nhập lại số ${old} để lưu trữ xong rồi mới đổi. Nếu đã quên mật khẩu của số ${old}, hãy bấm "Không" rồi dùng nút "Sao lưu ra tệp" trước. Đổi ngay bây giờ thì những thay đổi này sẽ mất hẳn. |
| 60 | `Vẫn đổi, chịu mất` | Vẫn đổi |
| 64 | `để cất xong sổ cũ` | Chưa đổi tài khoản. Hãy đăng nhập lại số điện thoại ${old} để lưu trữ xong sổ cũ. |
| 72 | `Sổ sẽ tự cất lên mạng` | Đã đăng nhập. Từ nay sổ tự lưu trữ trên tài khoản. |
| 90 | `Đã cất lên mạng.` | Đã lưu trữ. |
| 92 | `Chưa cất được.` | Chưa lưu trữ được. Sổ vẫn còn trên máy này, ứng dụng sẽ tự thử lại. |
| 101 | `Còn chỗ chưa cất lên mạng` | Đăng xuất khi chưa lưu trữ xong? |
| 102 | `chỗ mới ghi chưa cất lên mạng` | Còn ${waiting.value} thay đổi chưa lưu trữ. Đăng xuất thì chúng vẫn còn trên máy này, đăng nhập lại mới được lưu trữ. Muốn đăng nhập lại phải nhớ mật khẩu. |
| 108 | `sẽ không được cất lên mạng cho tới khi` | Sổ vẫn còn trên máy này, nhưng những gì ghi thêm sẽ không được lưu trữ cho tới khi đăng nhập lại. Muốn đăng nhập lại phải nhớ mật khẩu. |
| 118 | `Sổ vẫn nằm trên máy này` | Đã đăng xuất. Sổ vẫn còn trên máy này. |
| 141 | `Sổ đã được cất lên mạng` | Đã lưu trữ |
| 145 | `Đang cất sổ lên mạng…` | Đang lưu trữ… |
| 150 | `Chưa cất lên mạng được` | *Ba trường hợp:* còn thay đổi: Còn ${waiting} thay đổi chưa lưu trữ; *không còn, đang bị khoá:* Tài khoản đang bị khoá; *còn lại:* Chưa kết nối được tài khoản |
| 153 | `máy sẽ tự cất lên` | Sổ vẫn còn trên máy này. Ứng dụng sẽ tự thử lại. |
| 156 | `@click="sendNow"` | *Nút chỉ hiện khi `waiting > 0`.* |
| 158 | `Cất lên mạng ngay` | Lưu trữ ngay |
| 168 | `để sổ tiếp tục được cất lên mạng` | Sổ trên máy này là của số điện thoại {{ account.phone }}. Hãy đăng nhập lại để sổ tiếp tục được lưu trữ. |
| 171 | `Có tài khoản thì sổ được cất lên mạng` | Có tài khoản thì sổ được lưu trữ trên tài khoản: mất máy hay đổi máy vẫn còn sổ, và xem được trên cả điện thoại lẫn máy tính. Không có tài khoản vẫn ghi sổ như thường. |
| 205 | `Nhờ người cài ứng dụng đặt lại` | Quên mật khẩu? Hãy liên hệ người quản trị. Trong lúc đó vẫn ghi sổ như thường. |
| 210 | `Đang làm…` | Đang đăng nhập… |
| 212 | `Nhờ người cài ứng dụng tạo giúp` | Chưa có tài khoản? Hãy liên hệ người quản trị. |

### `src/presentation/views/SettingsView.vue`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 77 | `Sổ doanh thu cửa hàng` | Bản sao lưu sổ doanh thu |
| 81 | `Hãy bấm Gửi sổ cho con lần nữa` | Chưa sao lưu được. Sổ vẫn còn trên máy này. Hãy bấm "Sao lưu ra tệp" lần nữa. |
| 86 | `Đã gửi sổ đi.` | *Chia sẻ:* Đã sao lưu sổ ra tệp. *Tải về:* Đã tải tệp sao lưu về máy này. Hãy chép thêm một bản sang nơi khác. |
| 96 | `restoreBackup(await file.text())` | *Đọc tệp bằng `parseBackup` trước; tệp hỏng thì báo lỗi luôn, không hỏi. Tệp đúng thì hỏi:* xem khung ngay dưới bảng. |
| 99 | `Tệp không đúng loại.` | Hãy chọn đúng tệp sao lưu của ứng dụng này. |
| 100 | `Không nhận được sổ.` | Chưa khôi phục được. ${reason} |
| 180 | `<section class="card">` | *Khi `onAccount && !locked`: đổi thành `<details>` gập, đưa xuống cuối Cài đặt, nút không dùng `btn-primary btn-lg`. Còn lại: mở sẵn tại chỗ.* |
| 183 | `Gửi sổ đi cất` | Sao lưu sổ |
| 186 | `Nên gửi một bản cho con giữ` | Tài khoản đang bị khoá nên những gì ghi thêm chưa được lưu trữ. Nên sao lưu ra tệp để giữ một bản. |
| 189 | `Vẫn nên gửi thêm một bản cho con giữ` | Sổ đã tự lưu trữ trên tài khoản. Chỉ cần sao lưu ra tệp khi muốn giữ riêng một bản. |
| 192 | `hoặc gửi một bản cho con giữ` | Máy này đã đăng xuất nên những gì ghi thêm chưa được lưu trữ. Hãy đăng nhập lại, hoặc sao lưu ra tệp. |
| 195 | `Mỗi tháng nên gửi một bản cho con giữ` | Sổ chỉ lưu trên máy này. Mỗi tháng nên sao lưu một lần và giữ tệp ở nơi khác, để lỡ hỏng máy hay xoá nhầm ứng dụng thì không mất. *(thay cả dòng 196)* |
| 199 | `Lần gửi gần nhất` | Lần sao lưu gần nhất: {{ … }}. |
| 200 | `Chưa gửi lần nào.` | Chưa sao lưu lần nào. |
| 205 | `Gửi sổ cho con` | Sao lưu ra tệp |
| 209 | `Nhận sổ từ tệp đã gửi` | Khôi phục từ tệp |
| 213 | `Nhận sổ là cộng thêm vào sổ đang có` | Khôi phục là thêm các khoản trong tệp vào sổ đang có. Khoản nào có ở cả hai nơi thì lấy theo tệp. Dùng khi đổi máy hoặc mất sổ. *(thay cả dòng 214)* |
| 221 | `Đưa sổ ra màn hình chính` | Thêm ứng dụng vào màn hình chính |
| 226 | `Sổ đã được cất lên mạng` | Có tài khoản thì đăng nhập ở phần Tài khoản, đợi hiện "Đã lưu trữ". |
| 228 | `bấm "Gửi sổ cho con"` | Không có tài khoản thì bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp". |
| 241 | `Từ nay luôn mở sổ bằng` | Từ nay luôn mở ứng dụng bằng biểu tượng mới ở màn hình chính. |
| 245 | `Mở sổ mới thấy trống?` | Mở ứng dụng mới mà sổ trống? |
| 248 | `bấm "Nhận sổ từ tệp đã gửi"` | bấm "Khôi phục từ tệp" rồi chọn tệp vừa lưu. |
| 263 | `Các dòng này được in lên đầu` | Thông tin này được in ở đầu sổ doanh thu. |
| 320 | `['notice', { ok: !signedOut }]` | *Bỏ cả khung, dòng 320-332, và các import không còn dùng.* |

Hộp hỏi trước khi khôi phục:

- Tiêu đề: Khôi phục từ tệp này?
- Nội dung: Tệp có ${n} khoản, sẽ được thêm vào sổ đang có. Khoản nào có ở cả hai nơi thì lấy theo tệp. Khoản đã xoá mà
  còn trong tệp sẽ có lại.
- Thêm khi đang đăng nhập: Các thay đổi này cũng được lưu trữ trên tài khoản.
- Nút: Khôi phục / Không

### `src/presentation/views/TodayView.vue`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 71 | `phần Đưa sổ ra màn hình chính` | Khi cần, vào Cài đặt, xem phần "Thêm ứng dụng vào màn hình chính". |
| 85 | `function otherDay()` | *Thêm thông báo:* Chọn ngày cần ghi trên lịch. *Đặt luôn `monthMode` về `calendar`, vì nếu lần trước đang ở bảng chép thì không có lịch để chọn.* |
| 108 | `ngày báo thuế năm` | Còn {{ due.days }} ngày để báo doanh thu năm {{ due.year }} |
| 109 | `Đã quá hạn báo thuế năm` | Đã quá hạn báo doanh thu năm {{ due.year }} |
| 138 | `Ngày khác` | Chọn ngày khác |
| 182 | `Sổ chưa được cất lên mạng` | Những gì ghi thêm chưa được lưu trữ |
| 183 | `thì sổ mới được cất` | Máy này đã đăng xuất. Vẫn ghi sổ được, nhưng phải đăng nhập lại thì sổ mới được lưu trữ tiếp. |
| 190 | `Hãy hỏi người cài ứng dụng` | Tài khoản đang bị khoá nên những gì ghi thêm chưa được lưu trữ. Hãy liên hệ người quản trị. |
| 196 | `Thêm sổ ra màn hình chính` | Thêm ứng dụng vào màn hình chính để lần sau chạm một cái là mở. |
| 198 | `Hãy xem cách mang sổ sang trước` | Sổ đã ghi ở đây không tự sang theo. Hãy xem cách chuyển sổ sang trước. |
| 201 | `Chỉ cách thêm` | Xem cách thêm |
| 210 | `Đã lâu chưa gửi sổ đi cất` | *`lastBackup` rỗng:* Nên sao lưu sổ. *Còn lại:* Đã lâu chưa sao lưu sổ |
| 211 | `Gửi một bản cho con giữ` | Sổ chỉ lưu trên máy này. Hãy sao lưu ra tệp để lỡ hỏng máy không mất. |
| 212 | `Mở phần gửi sổ` | Mở phần sao lưu |

### `src/presentation/views/MonthView.vue`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 108 | `Chép từ sổ tay` | Chép sổ tay |
| 160 | `ngày đã qua: ghi` | Trong {{ … }} ngày đã qua: ghi {{ … }} ngày, nghỉ {{ … }} ngày, còn thiếu {{ … }} ngày. *"ghi" luôn hiện; "nghỉ" và "còn thiếu" chỉ hiện khi lớn hơn 0.* |
| 170 | `Ghi một số tổng cho cả tháng` | Ghi số tổng cả tháng |
| 194 | `shortVnd(day.total)` | *Hiện đủ số bằng `formatVnd`, bỏ `title` và import `shortVnd`.* |
| 219 | `Hôm đó nghỉ, không bán` | Bỏ đánh dấu nghỉ bán / Đánh dấu nghỉ bán |
| 237 | `Số tổng ${title.toLowerCase()}` | Ghi số tổng ${title.toLowerCase()} |

### `src/presentation/views/YearView.vue`

Ba nút dài hơn trước: thử ở cỡ chữ "Rất to" trên điện thoại.

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 104 | `chưa có số nào` | Năm {{ viewYear }} chưa ghi khoản nào. |
| 148 | `shortVnd(month.cash)` | *Hiện đủ số bằng `formatVnd`, bỏ import `shortVnd`.* |
| 170 | `Chép sổ` | Chép sổ tay |
| 178 | `Ghi tổng` | Ghi số tổng |
| 184 | `Mở tháng ${month.month}` | Xem tháng ${month.month} |
| 187 | `Mở` | Xem tháng |
| 198 | `Ghi bù tháng` | Ghi số tổng tháng ${bulkMonth} năm ${viewYear} |

### `src/presentation/views/TaxView.vue`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 83 | `Sang ứng dụng thuế rồi dán vào ô` | Đã sao chép ${…}. Hãy sang eTax Mobile hoặc trang web thuế rồi dán vào ô. |
| 84 | `Máy không cho chép` | Không sao chép được. Hãy gõ tay số này. |
| 98 | `Đã tải tệp Excel về máy.` | Đã tải tệp Excel về máy này. |
| 99 | `Chưa gửi được tệp Excel` | Chưa xuất được tệp Excel. Sổ vẫn còn trên máy này. Hãy bấm "Xuất tệp Excel" lần nữa. |
| 143 | `Nên nhờ con hoặc` | Xem phần "Khi vượt mức" ở dưới. Nếu cần, hãy hỏi cán bộ thuế hoặc người làm dịch vụ thuế. |
| 187 | `để ký và cất giữ` | In ra đúng mẫu S1a-HKD để ký và lưu giữ. Tệp Excel dùng khi cần gửi số liệu cho người khác xem. |
| 240 | `<ol class="steps">` | *Thêm một câu ngay trước danh sách:* Đánh dấu chỉ để tự theo dõi đã làm tới đâu, không gửi gì cho cơ quan thuế. |
| 269 | `'Ghi' : 'Chép'` | Ghi trong Cài đặt / Sao chép |
| 321 | `Chép` | Sao chép |
| 348 | `gõ mã chống máy` | Bấm «Tiếp tục» qua phần các thuế khác, kiểm tra lại, gõ mã trong hình, rồi gõ mã OTP để nộp. |
| 369 | `bản trong máy` | ít nhất 5 năm, bản giấy hoặc bản trên máy đều được. |

### `src/domain/tax/formFields.ts`

"Máy" ở đây là hệ thống thuế. Chỉ thay đoạn nêu ra, giữ phần còn lại của câu.

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 10 | `Máy tự điền` | Hệ thống tự điền |
| 74 | `Máy hiện sẵn` | Hệ thống thuế hiện sẵn |
| 81 | `Nếu máy hỏi` | Nếu hệ thống thuế hỏi |
| 93 | `máy tự để số 0` | hệ thống thuế tự để số 0 |
| 124 | `Máy để số 0` | Hệ thống thuế để số 0 |
| 137 | `Máy tự hiện` | Hệ thống thuế tự hiện |
| 143 | `Máy để số 0` | Hệ thống thuế để số 0 |
| 149 | `máy sẽ tính ra` | hệ thống thuế sẽ tính ra |
| 161 | `Máy tự tính` | Hệ thống thuế tự tính |
| 167 | `Máy tự tính` | Hệ thống thuế tự tính |
| 173 | `Máy tự cộng` | Hệ thống thuế tự cộng |
| 179 | `Máy để số 0` | Hệ thống thuế để số 0 |
| 190 | `Máy hỏi` | Hệ thống thuế hỏi |
| 202 | `nên máy hiện` | nên hệ thống thuế hiện |

### `src/domain/tax/guide.ts`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 55 | `bấm «Chép sổ»` | Vào màn Năm, bấm "Chép sổ tay" ở từng tháng còn trống để chép lại từng ngày. Không có số từng ngày thì bấm "Ghi số tổng" và gõ tổng của cả tháng. |
| 81 | `Trong ứng dụng nó nằm` | Trong eTax Mobile, tờ này nằm ở mục Khai thuế. |
| 87 | `Có bản ứng dụng ghi` | Có bản eTax Mobile ghi |
| 121 | `Ứng dụng hỏi về` | Hệ thống thuế hỏi về |
| 131 | `ký tên và cất giữ` | In sổ doanh thu, ký tên và lưu giữ |
| 134 | `Bấm nút «In sổ doanh thu»` | Bấm nút "In sổ doanh thu" |
| 136 | `Gửi thêm một bản sổ cho con giữ` | Giữ sổ cùng ảnh chụp màn hình đã nộp. |

### `src/presentation/components/NotebookGrid.vue`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 233 | `Bỏ số tổng cả tháng?` | Xoá số tổng cả tháng? |
| 234 | `ghi bù trước đây` | Tháng này đang có số tổng ${…}. Nếu nay chép từng ngày thì nên xoá số đó để khỏi tính hai lần. |
| 235 | `Bỏ số tổng` | Xoá số tổng |
| 238 | `Đã bỏ số tổng cả tháng.` | Đã xoá số tổng cả tháng. |
| 254 | `có nhiều dòng trong sổ` | có nhiều dòng trong sổ tay |
| 278 | `số tổng ghi bù` | Tháng này đang có số tổng cả tháng {{ … }}. |
| 280 | `Bỏ số tổng đó` | Xoá số tổng đó |
| 284 | `Bảng chép sổ` | Bảng chép sổ tay ${monthLabel} |
| 342 | `Chỉ gõ số và dấu cộng` | Chưa lưu. Chỉ gõ số và dấu cộng. |
| 365 | `ngày, nghỉ` | *"nghỉ … ngày" chỉ hiện khi lớn hơn 0, như MonthView 160.* |
| 391 | `Gõ con số mẹ đã cộng` | Không bắt buộc. Gõ số tổng đã cộng trong sổ tay để xem có khớp với bảng trên không. |
| 415 | `con số cộng tay trong sổ bị sai` | số cộng trong sổ tay bị sai. |

### Các file còn lại của app

| File : dòng | Tìm | Thay bằng |
|---|---|---|
| `src/presentation/App.vue:83` | `Sổ doanh thu tạp hoá` | Sổ doanh thu |
| `src/presentation/App.vue:90` | `Sổ có bản mới.` | Ứng dụng có bản mới. Những gì đã ghi vẫn còn nguyên. |
| `src/presentation/App.vue:99` | `Sổ doanh thu tạp hoá` | Sổ doanh thu |
| `index.html:15` | `Sổ doanh thu tạp hoá` | Sổ doanh thu |
| `admin.html:10` | `Sổ doanh thu tạp hoá` | Quản trị - Sổ doanh thu |
| `public/manifest.webmanifest:2` | `Sổ doanh thu tạp hoá` | Sổ doanh thu |
| `src/presentation/components/AmountInput.vue:47` | `Thêm 3 số 0` | Thêm 000 |
| `src/presentation/components/EntryForm.vue:68` | `Đã ghi ${formatVnd(entry.amount)}` | *Khi đang sửa:* Đã lưu thay đổi: ${…}, ngày ${…}. *Ghi mới: giữ nguyên.* |
| `src/presentation/components/EntryForm.vue:104` | `Bấm Ghi vào sổ để lưu` | Số này chưa ghi vào sổ. Bấm "Ghi vào sổ" để lưu. |
| `src/presentation/components/MonthBulkForm.vue:44` | `Đã bỏ số tổng của` | Đã xoá số tổng của ${label.value}. |
| `src/presentation/components/ThresholdCard.vue:17` | `So với mức` | Mức phải nộp thuế: trên {{ … }} đồng một năm |
| `src/presentation/components/ThresholdCard.vue:29` | `đã vượt mức.` | Năm {{ year }} đã vượt mức phải nộp thuế. |
| `src/presentation/components/ThresholdCard.vue:30` | `phải nộp thuế. Cách làm` | Vượt {{ … }}. Cách làm có ở màn Kê khai. |
| `src/presentation/components/ThresholdCard.vue:33` | `Sắp chạm mức.` | Sắp tới mức phải nộp thuế. |
| `src/presentation/components/ThresholdCard.vue:34` | `nữa là vượt` | Đã bán được {{ … }}% của mức này, còn {{ … }} nữa là vượt. |
| `src/presentation/components/ThresholdCard.vue:37` | `nữa mới tới mức phải nộp thuế` | Đã bán được {{ … }}% của mức này, còn {{ … }} nữa mới tới. |
| `src/presentation/unfinished.ts:22` | `nhưng chưa bấm ${button}` | Vừa gõ ${…} nhưng chưa bấm "${button}". Đóng lại thì số này mất. |
| `src/composition/sync.ts:20` | `Đưa sổ trên máy này lên tài khoản?` | Thêm sổ trên máy này vào tài khoản? |
| `src/application/store.ts:121` | `Bộ nhớ của máy đã đầy` | Không lưu được vào máy này. Có thể bộ nhớ đã đầy hoặc trình duyệt đang chặn việc lưu. Hãy xoá bớt ảnh hoặc video rồi thử lại. |
| `src/application/store.ts:205` | `Đã nhận ${incoming.length} khoản` | Đã khôi phục ${incoming.length} khoản từ tệp. |
| `src/application/store.ts:206` | `Không lưu được dữ liệu` | Không lưu được sổ vào máy này. |
| `src/domain/revenue/backup.ts:7` | `Tệp không phải bản sao lưu` | Tệp này không phải bản sao lưu của sổ doanh thu. |
| `src/domain/revenue/backup.ts:9` | `Dòng thứ` | Khoản thứ ${invalid + 1} trong tệp sao lưu bị lỗi. |

Chỉ hiện trong console, đổi cho đồng nhất: `src/application/sync.ts:90`, `:194`,
`src/infrastructure/localStorage/bookStorage.ts:83` ("gửi", "cất" → "lưu trữ").

Giữ nguyên: `NotebookGrid.vue:300` (spec ghim chữ), ngày trong tệp Excel `ledger.ts:59` (để Excel không đảo ngày và tháng).

### `src/presentation/admin/ShopsPanel.vue`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 87 | `Máy không cho chép` | Không sao chép được. Hãy bôi đen rồi sao chép. |
| 114 | `chưa rõ số (mã` | Không có số điện thoại (mã …) *Trong câu "Đã khoá tài khoản …" (132, 141) thì viết thường chữ đầu.* |
| 152 | `dateStyle: 'short'` | *Hiện dạng 05/03/2027 20:30. Kiểu `short` đang ra "20:05 2/1/27".* |
| 160 | `Tạo tài khoản cho tiệm` | Tạo tài khoản cho cửa hàng |
| 190 | `Sinh mật khẩu` | Tạo mật khẩu giúp |
| 201 | `Các tiệm` | Các cửa hàng ({{ shops.length }}) |
| 210 | `còn thiếu một số tiệm` | Danh sách chưa tải đủ, còn thiếu một số cửa hàng. Hãy bấm "Làm mới". |
| 212 | `lần cất gần nhất` | Chưa tải được tên cửa hàng, số khoản và lần lưu trữ gần nhất. Các việc khác vẫn làm được. |
| 214 | `Chưa có tiệm nào.` | Chưa có cửa hàng nào. |
| 220 | `Tên tiệm` | Tên cửa hàng |
| 223 | `Số khoản đã cất` | Số khoản |
| 224 | `Cất gần nhất` | Lưu trữ gần nhất |
| 225 | `Việc` | Thao tác |
| 233 | `Email tài khoản đã bị đổi` | Không khớp số điện thoại. *Dòng nhỏ kèm theo:* Tài khoản này không còn đăng nhập được bằng số điện thoại bên trên. |
| 242 | `shop.entryCount` | *Số có dấu chấm: 1.250 (`formatNumber`).* |
| 277 | `Chép lại để đưa cho chủ tiệm` | Hãy sao chép để đưa cho chủ cửa hàng. Mật khẩu chỉ hiện lần này, đóng khung này là không xem lại được. |
| 282 | `'Đã chép' : 'Chép'` | Đã sao chép / Sao chép |
| 284 | `Đã chép xong` | Xong |
| 292 | `Tên do tiệm tự đặt` | Tên do cửa hàng tự đặt: {{ … }} |
| 295 | `không cất sổ lên mạng được nữa` | Tài khoản này sẽ không đăng nhập và không lưu trữ thêm được nữa, cho tới khi mở khoá. Sổ đã lưu trữ vẫn còn nguyên. *(thay cả dòng 296)* |
| 315 | `Sinh mật khẩu khác` | Tạo mật khẩu khác |

### `src/presentation/admin/AdminApp.vue` và `problems.ts`

| File : dòng | Tìm | Thay bằng |
|---|---|---|
| `src/presentation/admin/AdminApp.vue:60` | `Trang này chưa được cấu hình` | Trang quản trị chưa dùng được vì thiếu phần cài đặt kết nối. *Rồi xuống dòng, chữ nhỏ:* Chi tiết kỹ thuật: bản build thiếu `VITE_SUPABASE_URL` hoặc `VITE_SUPABASE_ANON_KEY`. |
| `src/presentation/admin/AdminApp.vue:73` | `Đăng nhập` | Đăng nhập quản trị. *Thêm dòng dưới:* Dùng email quản trị, không phải số điện thoại của cửa hàng. |
| `src/presentation/admin/AdminApp.vue:92` | `Đang làm…` | Đang đăng nhập… |
| `src/presentation/admin/problems.ts:6` | `Phiên đăng nhập đã hết` | Đã hết thời gian đăng nhập. Hãy đăng nhập lại. |
| `src/presentation/admin/problems.ts:12` | `Hãy bấm Làm mới` | Không tìm thấy tài khoản này. Hãy bấm "Làm mới". |
| `src/presentation/admin/problems.ts:13` | `tài khoản của tiệm` | Đây không phải tài khoản của cửa hàng nên không đổi được ở đây. |

### `README.md`

| Dòng | Tìm | Thay bằng |
|---|---|---|
| 1 | `Sổ doanh thu tạp hoá` | Sổ doanh thu |
| 14 | `gửi sổ đi cất, nhận sổ từ tệp` | Cỡ chữ, tài khoản, thông tin cửa hàng, sao lưu ra tệp, khôi phục từ tệp, mức thuế |
| 18 | `Chép từ sổ tay` | Vào màn Tháng, chọn **Chép sổ tay**. |
| 47 | `từ đó sổ tự được cất lên mạng` | từ đó sổ tự lưu trữ trên tài khoản |
| 53 | `máy tự cất lên` | Có mạng lại thì ứng dụng tự lưu trữ. |
| 78 | `Mỗi tiệm cất được` | Mỗi cửa hàng lưu trữ được |
| 80 | `chưa cất lên mạng được` | khoản mới chưa lưu trữ được. |
| 110 | `Đưa lên iPhone của mẹ` | Đưa lên iPhone |
| 123 | `máy của mẹ tự lấy bản mới` | máy đã cài tự lấy bản mới |
| 128 | `Ứng dụng không có máy chủ` | Chưa đăng nhập: sổ chỉ nằm trong `localStorage` của thiết bị, không gửi đi đâu. Đã đăng nhập: sổ vẫn nằm trên thiết bị và được lưu trữ thêm trên Supabase. |
| 131 | `Gửi sổ cho con` | **Sao lưu ra tệp** |
| 133 | `Nhận sổ từ tệp đã gửi` | **Khôi phục từ tệp** cộng tệp đó vào sổ đang có, có hỏi lại trước: khoản trùng lấy theo tệp, khoản mới thì thêm, khoản đã xoá mà còn trong tệp sẽ có lại. |
| 134 | `Ứng dụng nhắc gửi sổ` | Khi máy chưa gắn với tài khoản, ứng dụng nhắc sao lưu nếu chưa sao lưu lần nào hoặc đã từ 30 ngày. |

## E. Spec phải sửa theo

Tìm bằng cách đọc, chưa chạy test.

| File : dòng | Đang ghim |
|---|---|
| `src/presentation/views/send-failed.spec.ts:18` | `Chưa gửi được. Sổ vẫn còn trong máy.` |
| `src/presentation/views/send-failed.spec.ts:22` | `Chưa gửi được tệp Excel.` |
| `src/presentation/views/send-failed.spec.ts:50` | `/Gửi sổ/` |
| `src/presentation/views/send-failed.spec.ts:56` | `/Gửi sổ/` |
| `src/presentation/App-version.spec.ts:9` | `Sổ có bản mới.` |
| `src/presentation/views/install-hint.spec.ts:44` | `Thêm sổ ra màn hình chính` |
| `src/presentation/views/install-hint.spec.ts:45` | `cách mang sổ sang trước` |
| `src/presentation/views/install-hint.spec.ts:83` | `Đưa sổ ra màn hình chính` |
| `src/presentation/views/install-hint.spec.ts:94` | `Đưa sổ ra màn hình chính` |
| `src/presentation/views/install-hint.spec.ts:96` | `Mở sổ mới thấy trống?` |

`NotebookGrid-days.spec.ts:90-100` ghim "ghi … ngày", "nghỉ … ngày" với số lớn hơn 0 nên vẫn đúng.

## F. Nhánh `quan-tri-chuc-nang` (worktree `agent-a46c210bb9d78aea3`)

Nhánh này mới có lớp bên dưới (commit `f27087e`), chưa có giao diện mới. `ShopsPanel.vue` ở đó là bản cũ, nên lấy bản của
`chuan-hoa-giao-dien` làm gốc rồi mới thêm giao diện.

- Vẫn còn "tiệm", "cất", "Chép", "Sinh mật khẩu", "Phiên đăng nhập" trong `ShopsPanel.vue` và `problems.ts`: theo mục D.
- README có câu "không có chức năng xoá tài khoản": bỏ khi gộp nhánh.
- Chữ cho phần mới (đổi số, xoá, sắp xếp, đổi mật khẩu quản trị: xem mục G):

| Chỗ | Chữ |
|---|---|
| Nút | Đổi số điện thoại / Xoá tài khoản / Đổi mật khẩu quản trị |
| Cột mỗi cửa hàng (`lineCount`, `noteBytes`) | Dung lượng đã dùng: 1.200 / 30.000 dòng. *Ghi chú: 0,3 / 5 MB* |
| Cả database (`usage`) | Dung lượng chung: 40 / 500 MB |
| `same-phone` | Số mới trùng với số đang dùng. |
| Ô tìm | Tìm theo số điện thoại hoặc tên cửa hàng |
| Ô lọc | Chỉ hiện tài khoản đang khoá |
| Tìm không thấy | Không có cửa hàng nào khớp. |

## G. Đợt sửa sau soát (2027-01-02)

Số dòng lấy sau khi mục D đã áp dụng. **Chỗ nào G khác D hoặc F thì theo G.** Phần in nghiêng là hành vi phải làm,
không phải chữ trên màn. Số trong ngoặc ở cột cuối là điểm soát tương ứng.

### `src/presentation/components/AccountCard.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 14 | `thay đổi chưa lưu trữ` | Còn ${waiting.value} thay đổi chưa lưu trữ trên tài khoản | (1) |
| 65 | `Tốt nhất là bấm "Không"` | Máy này còn ${waiting.value} thay đổi của số ${old} chưa lưu trữ trên tài khoản. Đổi bây giờ thì những thay đổi này mất hẳn. Hãy bấm "Không", rồi đăng nhập lại số ${old} hoặc bấm "Sao lưu ra tệp" trước. | (8) |
| 66 | `yes: 'Vẫn đổi'` | Vẫn đổi, chịu mất | (8) |
| 98 | `ứng dụng sẽ tự thử lại` | Chưa lưu trữ được. Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G rồi bấm lại. | (7) |
| 108 | `đăng nhập lại mới được lưu trữ` | Còn ${waiting.value} thay đổi chưa lưu trữ trên tài khoản. Chúng vẫn còn trên máy này, đăng nhập lại mới được lưu trữ. Muốn đăng nhập lại phải nhớ mật khẩu. | (1) |
| 114 | `những gì ghi thêm sẽ không được lưu trữ` | Sổ vẫn còn trên máy này. Những gì ghi thêm chỉ có trên máy này cho tới khi đăng nhập lại. Muốn đăng nhập lại phải nhớ mật khẩu. | (1) |
| 159 | `Ứng dụng sẽ tự thử lại.` | *Còn thay đổi:* Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G, có mạng lại ứng dụng sẽ tự lưu trữ. Nếu có mạng mà vẫn vậy, hãy liên hệ người quản trị. *Không còn thay đổi:* Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G, có mạng lại ứng dụng sẽ tự kết nối. | (7) Trạng thái `waiting` không cho biết do mạng hay do hết dung lượng, nên cần câu cuối. |
| 161 | `Trên máy khác, đăng nhập bằng` | *Giữ chữ.* | (6) *Ẩn khi `status === 'locked'`.* |
| 162 | `v-if="waiting > 0"` | *Giữ chữ.* | (6) *Nút chỉ hiện khi còn thay đổi và không bị khoá.* |
| 174 | `để sổ tiếp tục được lưu trữ` | Sổ trên máy này là của số điện thoại {{ account.phone }}. Hãy đăng nhập lại để sổ tiếp tục được lưu trữ trên tài khoản. | (1) |

### `src/presentation/components/BackupCard.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 34 | `Đã sao lưu sổ ra tệp.` | Đã sao lưu sổ. Tệp nằm ở nơi vừa chọn, ví dụ ứng dụng Tệp hoặc Zalo. | (10) |
| 35 | `Đã tải tệp sao lưu về máy này` | Đã tải tệp sao lưu vào mục Tải về của máy này. Hãy chép thêm một bản sang nơi khác. | (10) |
| 47 | `parseBackup(json).length` | Tệp này không có khoản nào nên không khôi phục. Sổ đang có không đổi. Hãy chọn tệp khác. | (5) *Khi `count === 0`: báo lỗi câu này, không hỏi.* |
| 51 | `Khoản nào có ở cả hai nơi thì lấy theo tệp` | Tệp có ${count} khoản, sẽ được thêm vào sổ đang có. Khoản nào đã sửa sau khi sao lưu sẽ trở về số trong tệp. Khoản nào đã xoá sau khi sao lưu sẽ có lại. | (10) *Câu thêm khi đang đăng nhập (dòng 52) giữ nguyên.* |
| 59 | `Hãy chọn đúng tệp sao lưu của ứng dụng này` | Tệp này không phải bản sao lưu của Sổ doanh thu. Sổ đang có không đổi. Hãy chọn tệp khác. | (5) |
| 68 | `PhPaperPlaneTilt` | *Đổi biểu tượng sang `PhFileArrowDown`.* | (21) |
| 69 | `Sao lưu sổ` | Sao lưu và khôi phục sổ | (2) *Dùng cho cả lúc gập và lúc mở sẵn. Khi gập, thêm dòng phụ ngay dưới tên:* Bấm để mở *; đang mở thì là* Bấm để thu gọn |
| 73 | `những gì ghi thêm chưa được lưu trữ. Nên` | Tài khoản đang bị khoá nên những gì ghi thêm chỉ mới có trên máy này. Nên sao lưu ra tệp để giữ một bản. | (1) |
| 76 | `Sổ đã tự lưu trữ trên tài khoản` | *Còn thay đổi chưa lưu trữ:* Còn ${n} thay đổi chỉ mới có trên máy này, chưa lưu trữ trên tài khoản. Muốn chắc thì sao lưu ra tệp. *Không còn: giữ câu cũ.* | (9) *Đang lưu trữ (`syncing`) thì giữ câu cũ, để chữ không nháy mỗi lần ghi.* |
| 79 | `những gì ghi thêm chưa được lưu trữ. Hãy` | Máy này đã đăng xuất nên những gì ghi thêm chỉ mới có trên máy này. Hãy đăng nhập lại, hoặc sao lưu ra tệp. | (1) |
| 96 | `PhPaperPlaneTilt` | *Đổi biểu tượng sang `PhFileArrowDown`.* | (21) |
| 98 | `</button>` | Trên iPhone: bấm nút này rồi chọn "Lưu vào Tệp", hoặc gửi qua Zalo cho chính mình. | (10) *Dòng chữ nhỏ ngay dưới nút "Sao lưu ra tệp".* |
| 100 | `PhDownloadSimple` | *Đổi biểu tượng sang `PhClockCounterClockwise`.* | (21) |
| 105 | `Khoản nào có ở cả hai nơi thì lấy theo tệp` | Khôi phục là thêm các khoản trong tệp vào sổ đang có. Khoản nào đã sửa sau khi sao lưu sẽ trở về số trong tệp. Dùng khi đổi máy hoặc mất sổ. | (10) |

### `src/domain/revenue/backup.ts` và `src/application/store.ts`

| File : dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| `src/domain/revenue/backup.ts:7` | `Tệp này không phải bản sao lưu` | Tệp này không phải bản sao lưu của Sổ doanh thu. Sổ đang có không đổi. Hãy chọn tệp khác. | (5) |
| `src/domain/revenue/backup.ts:9` | `trong tệp sao lưu bị lỗi` | Khoản thứ ${invalid + 1} trong tệp bị lỗi. Sổ đang có không đổi. Hãy chọn tệp khác. | (5) |
| `src/application/store.ts:206` | `Đã khôi phục ${incoming.length} khoản` | *Giữ chữ. Nút bên cạnh:* Lấy lại sổ cũ | (22) *Nên có, xem cuối mục G.* |
| `src/application/store.ts:207` | `Không lưu được sổ vào máy này.` | Không lưu được vào máy này, có thể bộ nhớ đã đầy. Hãy xoá bớt ảnh hoặc video rồi thử lại. | (5) Câu này đang đè lên câu đầy đủ của `SAVE_FAILED`. |

### `src/presentation/unfinished.ts`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 21 | `Số này chưa ghi vào sổ` | *Khi sửa khoản cũ:* Số mới chưa lưu | (4) *Ghi mới: giữ cả ba câu cũ.* |
| 22 | `Đóng lại thì số này mất.` | *Khi sửa khoản cũ:* Vừa sửa thành ${số mới} nhưng chưa bấm "Lưu thay đổi". Đóng lại thì khoản này vẫn giữ số cũ là ${số cũ}. | (4) *`EntryForm` phải đưa thêm số cũ sang.* |
| 23 | `Bỏ số này` | *Khi sửa khoản cũ:* Bỏ số mới | (4) *Nút kia vẫn là "Quay lại".* |

### `src/presentation/views/SettingsView.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 81 | `Mức doanh thu phải lớn hơn 0` | Mức phải nộp thuế phải lớn hơn 0 và tỷ lệ thuế phải là số từ 0 đến 100. | (18) |
| 124 | `Điện thoại sẽ tự hiện lời nhắc` | Điện thoại sẽ tự hiện lời nhắc "Ghi tiền bán hàng hôm nay" vào giờ đã chọn, ngày nào cũng nhắc. Chỉ cần đặt một lần. Nên mở phần này trên điện thoại rồi đặt, vì đặt ở máy nào thì máy đó nhắc. | (11) *Thay cả dòng 125.* |
| 153 | `Có tài khoản thì đăng nhập ở phần Tài khoản` | *Theo trạng thái, xem bảng dưới.* | (11) *Thay cả dòng 152-154.* |
| 173 | `Sổ cũ vẫn còn trong Safari` | *Theo trạng thái, xem bảng dưới.* | (11) *Thay cả dòng 173-174.* |
| 191 | `Tên hộ kinh doanh` | Tên cửa hàng | (18) *Thêm chữ nhỏ dưới nhãn:* Nên ghi đúng tên trên giấy đăng ký hộ kinh doanh, vì tên này được in lên sổ. |
| 230 | `Mức doanh thu một năm không phải nộp thuế` | Mức phải nộp thuế: cả năm bán trên | (18) |

Hướng dẫn thêm vào màn hình chính, khi máy đã có sổ:

| Trạng thái | Phần làm trước (dòng 152-154) | "Mở ứng dụng mới mà sổ trống?" (dòng 173-174) |
|---|---|---|
| Đã đăng nhập, đã lưu trữ | **Sổ đã lưu trữ trên tài khoản, không cần làm gì trước.** | Vào Cài đặt, đăng nhập bằng cùng số điện thoại là thấy lại sổ. |
| Đã đăng nhập, chưa lưu trữ xong | **Làm trước: đợi lưu trữ xong.** Xem phần Tài khoản, khi nào hiện "Đã lưu trữ" thì làm tiếp. | *Như trên.* |
| Bị khoá | **Làm trước: giữ lại sổ đã ghi ở đây.** Bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp". | Sổ cũ vẫn còn trong Safari. Vào Cài đặt, bấm "Khôi phục từ tệp" rồi chọn tệp vừa lưu. |
| Đã đăng xuất | **Làm trước: giữ lại sổ đã ghi ở đây.** Đăng nhập lại ở phần Tài khoản, đợi hiện "Đã lưu trữ". Không đăng nhập được thì bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp". | *Giữ câu cũ.* |
| Chưa có tài khoản | *Giữ câu cũ.* | *Giữ câu cũ.* |

### `src/presentation/views/TodayView.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 114 | `displayDate(declarationDeadline(due.year))` | *Bỏ cả dòng.* | (12) *Chốt bỏ: dòng trên đã nói còn mấy ngày, màn Kê khai có ngày cụ thể. Bỏ import không còn dùng.* |
| 142 | `Chọn ngày khác` | Chọn ngày | (12) |
| 184 | `PhPaperPlaneTilt` | *Đổi biểu tượng sang `PhCloudSlash`.* | (21) |
| 186 | `Những gì ghi thêm chưa được lưu trữ` | Những gì ghi thêm chỉ mới có trên máy này | (1) |
| 188 | `thì sổ mới được lưu trữ tiếp` | Máy này đã đăng xuất. Vẫn ghi sổ được. Hãy đăng nhập lại để lưu trữ trên tài khoản. | (1) |
| 197 | `những gì ghi thêm chưa được lưu trữ` | Tài khoản đang bị khoá. Vẫn ghi sổ được, nhưng những gì ghi thêm chỉ mới có trên máy này. Hãy liên hệ người quản trị. | (1) |
| 206 | `không tự sang theo` | *Đã đăng nhập, đã lưu trữ:* Mở ứng dụng ở màn hình chính lần đầu, hãy đăng nhập lại để thấy sổ. *Còn lại:* Sổ đã ghi ở đây không tự sang ứng dụng ở màn hình chính. Hãy xem cách chuyển sổ trước khi thêm. | (12) |
| 216 | `PhPaperPlaneTilt` | *Đổi biểu tượng sang `PhFileArrowDown`.* | (21) |
| 219 | `để lỡ hỏng máy không mất` | Sổ chỉ lưu trên máy này. Hãy sao lưu ra tệp, lỡ hỏng máy thì vẫn còn sổ. | (12) |

### `src/presentation/views/MonthView.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 170 | `Ghi số tổng cả tháng` | Số tổng cả tháng | (14) *Tên khung, đúng cho cả lúc chưa ghi và đã ghi.* |
| 193 | `longDate(day.date)` | Thứ tư, ngày 30 | (14) *Chỉ trong danh sách này. Tiêu đề khung từng ngày và `aria-label` giữ đủ tháng.* |
| 237 | `Ghi số tổng ${title.toLowerCase()}` | *Đã có số tổng:* Sửa số tổng ${title.toLowerCase()} *; chưa có: giữ câu cũ.* | (14) *Khớp tên nút ở dòng 180.* |

### `src/presentation/components/MonthBulkForm.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 60 | `</button>` | Xoá số tổng | (14) *Nút thứ hai, kiểu `btn-danger`, chỉ hiện khi tháng đã có số tổng. Hỏi trước, câu ở dưới. Xoá xong báo câu sẵn có ở dòng 44, kèm "Lấy lại".* |

Hộp hỏi khi bấm "Xoá số tổng":

- Tiêu đề: Xoá số tổng cả tháng?
- Nội dung: Số tổng ${label} là ${số tiền}. Các ngày đã ghi vẫn giữ nguyên.
- Nút: Xoá số tổng / Không

### `src/presentation/components/EntryForm.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 83 | `Khách trả bằng` | Nhận tiền bằng | (13) *Thêm chữ nhỏ cạnh nhãn, không hiện khi đang sửa:* Ngày có cả hai loại thì ghi thành hai khoản. |

### `src/presentation/components/NotebookGrid.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 289 | `Cộng ngày` | Cả ngày | (15) |
| 320 | `:placeholder="method.short"` | 0 | (15) *Bỏ `short` ở dòng 44-46. Hàng tiêu đề cột phải dính ở đầu màn cả trên điện thoại (nay chỉ dính trên máy tính), vì cuộn xuống thì không còn gì cho biết cột nào là tiền mặt.* |
| 392 | `để xem có khớp với bảng trên không` | Không bắt buộc. Gõ số tổng đã cộng trong sổ tay để xem đã khớp với bảng trên hay chưa. | (15) |
| 415 | `Dò lại từng ngày ở cột Cộng ngày` | Hãy dò lại tổng của từng ngày; nếu các ngày đều đúng thì số cộng trong sổ tay bị sai. | (15) *Không nhắc tên cột, vì cột đó không có tiêu đề trên điện thoại.* |

### `src/presentation/components/ThresholdCard.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 37 | `nữa mới tới.` | Đã bán được {{ … }}% của mức này, còn {{ … }} nữa mới tới mức phải nộp thuế. | (16) |

### `src/presentation/views/TaxView.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 150 | `Không phải nộp thuế. Chỉ cần báo doanh thu một lần.` | *Năm chưa hết:* Tới nay chưa vượt mức phải nộp thuế. *Năm đã hết: giữ câu cũ.* | (3) |
| 272 | `Ghi trong Cài đặt` | Mở Cài đặt | (17) |
| 293 | `<p class="muted small">` | Có bán thêm trên mạng (sàn thương mại điện tử, Facebook, Zalo…) thì bảng này chưa đủ. Hãy hỏi cán bộ thuế phường, xã. | (17) *Câu đầu bảng, đặt trước dòng này.* |
| 331 | `quy định không nói rõ cho hộ` | Hai ô (3) và (6): nếu chưa chắc, hoặc màn hình báo lỗi ở hai ô này, hãy hỏi cán bộ thuế phường, xã trước khi nộp. | (17) *Thay cả dòng 332. Lý do vẫn giữ trong README.* |
| 351 | `rồi gõ mã OTP để nộp` | Bấm «Tiếp tục» qua phần các thuế khác, kiểm tra lại, gõ mã trong hình, rồi gõ mã xác nhận (OTP) để nộp. | (18) |
| 391 | `Ứng dụng thuế có thể đổi tên nút` | eTax Mobile và trang web thuế có thể đổi tên nút | (18) |

### `src/domain/tax/guide.ts` và `formFields.ts`

| File : dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| `src/domain/tax/guide.ts:61` | `trước khi mở ứng dụng thuế` | Chuẩn bị trước khi mở eTax Mobile | (18) |
| `src/domain/tax/guide.ts:66` | `để nhận mã xác nhận gửi qua tin nhắn` | Điện thoại đang dùng số đã đăng ký với thuế, để nhận mã xác nhận (OTP) gửi qua tin nhắn. | (18) *Các chỗ sau trong cùng danh sách chỉ cần "mã xác nhận".* |
| `src/domain/tax/guide.ts:72` | `Chưa ghi. Vào Cài đặt` | Chưa ghi mã số thuế. | (17) |
| `src/domain/tax/guide.ts:161` | `Ngưỡng 1 tỷ đồng` | Mức phải nộp thuế (trên 1 tỷ đồng) | (18) |
| `src/domain/tax/guide.ts:178` | `đăng nhập được vào ứng dụng thuế` | Dùng tài khoản này đăng nhập được vào eTax Mobile. | (18) |
| `src/domain/tax/guide.ts:179` | `term: 'Mã OTP'` | Mã xác nhận (OTP) | (18) |
| `src/domain/tax/guide.ts:182` | `chỉ khi cả năm vượt ngưỡng` | chỉ khi cả năm vượt mức phải nộp thuế. | (18) |
| `src/domain/tax/guide.ts:183` | `phần doanh thu vượt ngưỡng` | phần doanh thu vượt mức phải nộp thuế. | (18) |
| `src/domain/tax/formFields.ts:93` | `không quá mức chịu thuế` | chưa vượt mức phải nộp thuế | (18) |
| `README.md:152` | `khi ứng dụng thuế đổi tên nút` | khi eTax Mobile đổi tên nút | (18) |
| `README.md:156` | `dưới mức chịu thuế` | chưa vượt mức phải nộp thuế | (18) |

### `src/presentation/admin/ShopsPanel.vue`

| Dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| 83 | `Số điện thoại: ${phone}` | *Tài khoản không có số: chỉ sao chép* Mật khẩu: ${password} | (19) |
| 155 | `'Chưa có'` | Chưa lần nào | (19) *Ngày tạo luôn có nên không bị ảnh hưởng.* |
| 192 | `Tạo mật khẩu giúp` | Tạo mật khẩu ngẫu nhiên | (19) |
| 240 | `không còn đăng nhập được bằng số điện thoại bên trên` | Tài khoản này không đăng nhập được bằng số điện thoại bên trên. Hãy bấm "Đổi số điện thoại" rồi gõ lại đúng số của cửa hàng. | (19) *Chỉ đổi khi đã có nút "Đổi số điện thoại".* |
| 278 | `{{ handout.phone }}` | *Tài khoản không có số: bỏ cả dòng, chỉ hiện mật khẩu.* | (19) |
| 299 | `numberOf(asked.shop)` | *Tài khoản không có số:* Tài khoản: không có số điện thoại (mã …) | (19) *Để không ra "Số điện thoại: Không có số điện thoại".* |

### Chức năng mới ở trang quản trị (nhánh `quan-tri-chuc-nang`)

| Chỗ | Chữ | Ghi chú |
|---|---|---|
| Đổi số: tiêu đề / ô gõ / nút | Đổi số điện thoại / Số điện thoại mới / Đổi số, Không | (20) |
| Đổi số: lời dặn | Từ nay cửa hàng đăng nhập bằng số mới. Mật khẩu và sổ giữ nguyên. Máy đang đăng nhập vẫn vào được; nên đặt lại mật khẩu ngay sau đó. | (20) |
| Đổi số: xong | Đã đổi sang số ${số mới}. Nên đặt lại mật khẩu ngay. | (20) |
| Xoá: tiêu đề / nút | Xoá hẳn tài khoản này? / Xoá hẳn, Không | (20) |
| Xoá: lời dặn | Sổ trên tài khoản sẽ mất hẳn, không lấy lại được. Máy của cửa hàng vẫn còn bản sổ trên máy đó. | (20) |
| Xoá: ô xác nhận, có số | Gõ lại số điện thoại ${số} để xác nhận | (19) |
| Xoá: ô xác nhận, không có số | Gõ lại 8 ký tự ${mã} để xác nhận | (19) *Cùng mã đang hiện trong "(mã …)".* |
| Xoá: xong | Đã xoá tài khoản ${số}. | (20) |
| `phone-mismatch`, có số | Chưa gõ đúng số điện thoại của tài khoản này. | (19) |
| `phone-mismatch`, không có số | Chưa gõ đúng 8 ký tự của mã tài khoản này. | (19) *Chọn câu ở hộp xoá; `problems.ts` không biết tài khoản nào.* |
| Sắp xếp: nút ở tiêu đề cột (`aria-label`) | Sắp xếp theo ${tên cột} | (20) *Kèm mũi tên và `aria-sort`.* |
| Sắp xếp: chiều của cột chữ và số | Tăng dần / Giảm dần | (20) |
| Sắp xếp: chiều của cột ngày | Mới nhất trước / Cũ nhất trước | (20) |
| Đổi mật khẩu quản trị: ô gõ / nút | Mật khẩu hiện tại, Mật khẩu mới / Đổi mật khẩu, Không | (20) |
| `ok` | Đã đổi mật khẩu. Các máy khác phải đăng nhập lại. | (20) |
| `wrong-current` | Mật khẩu hiện tại chưa đúng. Hãy gõ lại. | (20) |
| `same-password` | Mật khẩu mới trùng mật khẩu hiện tại. Hãy gõ mật khẩu khác. | (20) |
| `network` | Chưa rõ đã đổi được hay chưa. Hãy xem lại mạng rồi đăng nhập lại bằng mật khẩu mới; không được thì dùng mật khẩu cũ. | (20) |
| `bad-password`, `guessable-password` | *Dùng câu sẵn có trong `problems.ts`.* | (20) |

### Nút lấy lại sau khi khôi phục (22)

**Khuyên: nên có.** Khôi phục có thể đổi nhiều khoản một lúc, nặng hơn xoá một khoản, mà xoá một khoản đã có nút này.

- Nút trên thông báo: Lấy lại sổ cũ. Không dùng "Lấy lại" trơ, vì đứng cạnh "Đã khôi phục…" dễ hiểu là khôi phục thêm.
- Bấm xong báo: Đã lấy lại như cũ.
- Phải trả lại cả ngày nghỉ, tổng sổ tay và thông tin cửa hàng, vì `restoreBackup` cũng đổi các phần đó. Chỉ trả lại các
  khoản thì câu "như cũ" là sai.

### Spec phải sửa theo mục G

Tìm bằng cách đọc, chưa chạy test.

| File : dòng | Đang ghim |
|---|---|
| `src/presentation/components/AccountCard.spec.ts:72` | `ứng dụng sẽ tự thử lại` |
| `src/presentation/components/AccountCard.spec.ts:89` | `thay đổi chưa lưu trữ` |
| `src/presentation/components/AccountCard.spec.ts:90` | `thay đổi chưa lưu trữ` |
| `src/presentation/components/AccountCard.spec.ts:91` | `thay đổi chưa lưu trữ` |
| `src/presentation/components/BackupCard.spec.ts:78` | `Hãy chọn đúng tệp sao lưu` |
| `src/presentation/components/BackupCard.spec.ts:79` | `Hãy chọn đúng tệp sao lưu` |
| `src/presentation/components/BackupCard.spec.ts:80` | `Tệp này không phải bản sao lưu của sổ doanh thu` |
| `src/presentation/components/BackupCard.spec.ts:84` | `Khoản thứ 2 trong tệp sao lưu bị lỗi` |
| `src/presentation/components/BackupCard.spec.ts:107` | `Khoản đã xoá mà còn trong tệp sẽ có lại.` |
| `src/presentation/components/BackupCard.spec.ts:144` | `Không lưu được sổ vào máy này.` |
| `src/presentation/components/BackupCard.spec.ts:162` | `Đã sao lưu sổ ra tệp.` |
| `src/presentation/components/BackupCard.spec.ts:163` | `Đã tải tệp sao lưu về máy này.` |
| `src/presentation/components/BackupCard.spec.ts:186` | `những gì ghi thêm chưa được lưu trữ` |
| `src/presentation/components/BackupCard.spec.ts:187` | `những gì ghi thêm chưa được lưu trữ` |
| `src/presentation/views/SettingsView-backup.spec.ts:27` | `Sao lưu sổ` |
| `src/presentation/views/SettingsView-backup.spec.ts:38` | `Sao lưu sổ` |
| `src/presentation/views/SettingsView-backup.spec.ts:42` | `Sao lưu sổ` |
| `src/presentation/views/SettingsView-backup.spec.ts:53` | `Sao lưu sổ` |
| `src/presentation/views/TodayView-notices.spec.ts:53` | `Chọn ngày khác` |
| `src/presentation/views/install-hint.spec.ts:45` | `không tự sang theo` |
| `src/presentation/views/MonthView-labels.spec.ts:60` | `Thứ hai, ngày 2 tháng 3` |
| `src/presentation/views/MonthView-sheets.spec.ts:130` | `Bỏ số này` |
| `src/presentation/admin/ShopsPanel.spec.ts:93` | `không còn đăng nhập được` |

## H. Sau đợt tách màn (2027-01-02)

Đường dẫn cũ ở D–G nay tra theo tên file `*.texts.ts` nằm cạnh màn. **Chỗ nào H khác D–G thì theo H.** Phần in nghiêng
là việc phải làm, không phải chữ trên màn. Số trong ngoặc là điểm soát tương ứng.

Bố cục điện thoại và máy tính khác nhau, nên câu chỉ chỗ thì gọi tên phần hoặc tên nút, không nói "ở trên", "bên dưới",
"đầu màn". Ngoại lệ: thứ nằm ngay cạnh, trong cùng một khung.

### Kê khai

| File : dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| `src/presentation/shop/tax/tax.texts.ts:122` | `Xong ${done} trên ${all}` | Xong ${done}/${all} bước | (1) Số trơ không rõ đếm cái gì. |
| `src/presentation/shop/tax/tax.texts.ts:64` | `Xem phần "Khi vượt mức" ở dưới` | Xem phần "Khi vượt mức phải nộp thuế". Nếu cần, hãy hỏi cán bộ thuế hoặc người làm dịch vụ thuế. | (1, 6) Không nhắc vị trí; tên trong "…" phải đúng tên phần. |
| `src/presentation/shop/tax/tax.texts.ts:82` | `Làm lần lượt các bước bên dưới, xong` | Làm lần lượt từng bước ở phần "Các bước báo doanh thu", xong bước nào thì bấm "Đánh dấu đã làm" ở bước đó. | (1) |
| `src/presentation/shop/tax/tax.texts.ts:91` | `Vẫn nên nộp ngay` | Vẫn nên nộp ngay. Làm lần lượt từng bước ở phần "Các bước báo doanh thu". | (1) |
| `src/presentation/shop/tax/tax.texts.ts:106` | `` `Khi vượt mức ${shortVnd(threshold)} đồng` `` | Khi vượt mức phải nộp thuế | (6) *Tên phần cố định, nên không cần tham số `threshold` nữa.* |
| `src/presentation/shop/tax/tax.texts.ts:124` | `làm theo phần "Khi vượt mức"` | Các bước này dành cho năm không vượt mức. Năm đã vượt mức thì làm theo phần "Khi vượt mức phải nộp thuế". | (6) |
| `src/domain/tax/guide.ts:111` | `Bảng bên dưới giải thích từng ô` | Các ô còn lại để trống, rồi bấm «Thêm». Chưa rõ ô nào thì bấm "Xem từng ô của tờ khai điền gì". | (1) Nút này có sẵn ngay trong bước 5. |
| `src/domain/tax/guide.ts:134` | `ở đầu màn này` | Bấm nút "In sổ doanh thu" ở phần "Sổ doanh thu năm ${year}". Việc này làm trên máy tính có máy in thì tiện hơn. | (1) *Đổi nháy đơn thành nháy ngược để chèn năm.* |
| `src/domain/tax/guide.ts:141` | `` title: `Đã báo xong doanh thu năm ${year}` `` | Đánh dấu đã báo xong doanh thu năm ${year} | (1) Thẻ "Việc cần làm tiếp" đang đọc thành "Bước 8: Đã báo xong…", nghe như đã xong rồi. |
| `src/domain/tax/guide.ts:142` | `Đánh dấu ô này khi đã nộp` | Nộp xong thì bấm "Đánh dấu đã làm", để ứng dụng thôi nhắc. Hạn cuối là ngày ${…}. | (1) Ở đây không có ô nào để đánh dấu, chỉ có nút. |

### Hôm nay, Tháng, Cài đặt

| File : dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| `src/presentation/shop/month/month.texts.ts:13` | `Cách xem tháng` | Xem lịch hay chép sổ tay | (2) Chép sổ tay không phải là một cách xem. |
| `src/presentation/shop/month/month.texts.ts:34` | `vào các ngày đã ghi ở trên` | Dành cho tháng đã qua mà không ghi từng ngày. Số này được cộng thêm vào các ngày đã ghi. | (1) Không nhắc vị trí. |
| `src/presentation/shop/month/notebook/notebook.texts.ts:64` | `Chưa lưu. Chỉ gõ số và dấu cộng.` | Chưa lưu. Hãy gõ lại, chỉ dùng số và dấu cộng. | (2) Lỗi phải nói việc cần làm. |
| `src/presentation/shop/month/notebook/notebook.texts.ts:65` | `Cộng cả tháng ${month}` | Cả tháng ${month} | (6) Cùng tên với cột "Cả tháng" ở màn Năm và "Cả ngày" trong bảng này. |
| `src/presentation/shop/settings/backup/backup.texts.ts:32` | `xoá nhầm ứng dụng thì không mất` | Sổ chỉ lưu trên máy này. Mỗi tháng nên sao lưu một lần và giữ tệp ở nơi khác, lỡ hỏng máy hay xoá nhầm ứng dụng thì vẫn còn sổ. | (6) Câu cũ thiếu chữ, giống lỗi đã sửa ở màn Hôm nay (G, điểm 12). |

### Trang quản trị

| File : dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| `src/presentation/admin/shops/shops.texts.ts:16` | `locked: 'Đã khoá'` | Đang khoá | (3) Khớp ô lọc "Chỉ hiện tài khoản đang khoá". Thông báo "Đã khoá tài khoản …" giữ nguyên vì nói việc vừa làm. |
| `src/presentation/admin/shops/shops.texts.ts:104` | `/ ${formatNumber(total)} cửa hàng` | Đang hiện ${shown} / ${total} cửa hàng | (3) *Vẫn dùng `formatNumber`.* |
| `src/presentation/admin/shops/dialogs/PhoneChanged.vue:16` | `HANDOUT_TEXTS.done` | Để sau | (3) Câu ngay trên khuyên đặt lại mật khẩu, "Xong" nghe như không còn việc gì. *Thêm chữ riêng; "Xong" ở hộp mật khẩu giữ nguyên.* |

### Đưa sổ trên máy vào tài khoản được tạo lại

| File : dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| `src/composition/sync.ts:22` | `Đưa sổ trên máy này vào tài khoản mới?` | Thêm sổ trên máy này vào tài khoản mới? | (4) Cùng động từ với câu `join` và với nút. |
| `src/composition/sync.ts:23` | `đã được tạo lại. Máy này còn giữ` | Số ${số} nay là một tài khoản mới. Máy này còn giữ ${N} khoản đã ghi khi dùng tài khoản cũ. Các khoản này sẽ được thêm vào tài khoản mới và không tách ra lại được. Bấm "Không" thì sổ vẫn còn nguyên trên máy này. | (4) "Tạo lại" là chuyện của người quản trị, người dùng không biết. Câu cuối cho biết từ chối thì không mất sổ. |

### README.md

| File : dòng | Tìm | Thay bằng | Ghi chú |
|---|---|---|---|
| `README.md:12` | `so với mức 1 tỷ đồng của thuế` | Tổng 12 tháng, 4 quý, cả năm, so với mức phải nộp thuế (trên 1 tỷ đồng) | (6) |
| `README.md:54` | `ứng dụng hỏi có gộp sổ trên máy` | Lần đầu đăng nhập trên máy đã có sổ, ứng dụng hỏi có thêm sổ trên máy vào tài khoản không. | (4) |
| `README.md:93` | `Ở đó tạo tài khoản cho cửa hàng` | Mở `/admin.html` trên máy tính, đăng nhập bằng email quản trị. Ở đó xem danh sách cửa hàng, tạo tài khoản, đặt lại mật khẩu, đổi số điện thoại, khoá, mở khoá và xoá tài khoản. | (5) *Thay cả đoạn cùng dòng dưới.* |
| `README.md:94` | `không có chức năng xoá tài khoản` | Trang không hiện số tiền của cửa hàng nào. Xoá tài khoản là xoá hẳn sổ trên tài khoản, không lấy lại được; máy của cửa hàng vẫn còn bản sổ trên máy đó. | (5) |
| `README.md:107` | `thử xong thì xoá tài khoản đó trong Supabase` | Muốn thử thì tạo một cửa hàng thử riêng ở trang quản trị, thử xong thì bấm "Xoá tài khoản" của đúng cửa hàng đó, cũng ở trang quản trị. Không thử bằng tài khoản của cửa hàng thật. | (5) |
| `README.md:155` | `các ô số thuế máy tự để 0` | các ô số thuế hệ thống thuế tự để 0 | (6) |
| `README.md:160` | `## Cấu trúc mã` | *Cần viết lại cả mục theo cấu trúc mới.* | (5) *Mục này còn đường dẫn cũ và chữ "hoàn tác" (nay là "lấy lại").* |

### Nút gom việc của mỗi cửa hàng (sắp làm)

- Nút: Thao tác. `aria-label`: Thao tác với tài khoản ${số, hoặc "không có số điện thoại (mã …)"}, vì hàng nào cũng có nút này.
- Thứ tự: Đặt lại mật khẩu, Đổi số điện thoại, Khoá (hoặc Mở khoá), Xoá tài khoản. Xoá đứng cuối, tách riêng.

### Duyệt, giữ nguyên

- Kê khai: "Việc cần làm tiếp", "Bước {n}: {tên bước}", "Mở bước này".
- Hôm nay, Tháng, Năm: "Cách gõ số: theo nghìn đồng", "Cách gõ số: đủ số đồng", "Tháng 12/2026" (chỉ trên thanh trên cùng),
  "Ghi chú (không cần cũng được)", đầu bảng "Tháng", "Tiền mặt", "Chuyển khoản", "Cả tháng".
- Quản trị: "Gần đầy", "Đang dùng", "Quản trị" dưới tên ứng dụng, cột "Ngày tạo".
- Nút "Thêm vào tài khoản" / "Không", và câu `join` thường.

## I. Sau lượt dọn (2027-01-02)

**Chỗ nào I khác D–H thì theo I.** Phần in nghiêng là việc phải làm, không phải chữ trên màn. Số trong ngoặc là điểm
soát tương ứng. Tìm theo cột "Tìm", mỗi cụm chỉ có ở một dòng của file.

### Hôm nay, Tháng, Kê khai

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/today/today.texts.ts` | `stuckMore: 'Sổ vẫn còn trên máy này, có mạng lại` | Sổ vẫn còn trên máy này. Có mạng lại ứng dụng sẽ tự lưu trữ. Nếu có mạng mà vẫn vậy, hãy liên hệ người quản trị. | (4) Cùng ý, cùng lời với câu ở Cài đặt. Trạng thái này không chỉ do mất mạng (G, điểm 7), nên phải có câu cuối. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `cộng chung với các ngày bên dưới` | Số đó đang được cộng thêm vào các ngày đã ghi. | (7) Bảng nằm ở khung khác. Cùng lời với khung "Số tổng cả tháng". |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `để xem đã khớp với bảng trên hay chưa` | Không bắt buộc. Gõ số tổng đã cộng trong sổ tay để xem đã khớp với tổng trong ứng dụng hay chưa. | (7) Bảng nằm ở khung khác. Tổng này gồm cả số tổng cả tháng, không chỉ các ô trong bảng. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `bảng trên cộng được` | *Chỉ thay "bảng trên cộng được":* ứng dụng cộng được | (7) Như trên. Phần còn lại của câu giữ nguyên. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `Bỏ đánh dấu nghỉ ngày` | Bỏ đánh dấu ngày ${day} nghỉ bán | (8) Chữ cho trình đọc màn hình. Khớp "Đánh dấu ngày … nghỉ bán" và tên "Nghỉ bán" ở mục B. |
| `src/presentation/shop/tax/tax.texts.ts` | `nên bảng dưới không còn đúng` | *Chỉ thay "bảng dưới":* bảng này | (7) Hai câu khác trong cùng khung đều gọi là "bảng này". |

### Trang quản trị

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/admin/shops/shops.texts.ts` | `none: 'Chưa sắp xếp'` | Thứ tự ban đầu | (5) Đây là một lựa chọn để quay về, không phải trạng thái. Đọc liền với nhãn: "Sắp xếp theo: Thứ tự ban đầu". |
| `src/presentation/admin/shops/shops.texts.ts` | `` `Đổi chiều sắp xếp: ${direction}` `` | Đổi chiều sắp xếp, đang là ${direction} | (5) Chữ cho trình đọc màn hình. Có dấu hai chấm thì nghe như bấm xong sẽ thành chiều đó. |

### Câu hỏi khi đăng nhập tài khoản khác

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/shared/accountQuestions.texts.ts` | `title: 'Đổi sang sổ của số điện thoại khác?'` | *Tài khoản mới không có số:* Đổi sang sổ của tài khoản khác? *Có số: giữ câu cũ.* | (9) |
| `src/presentation/shop/shared/accountQuestions.texts.ts` | `Đổi xong, máy chỉ hiện sổ của số` | *Ghép theo bảng dưới.* | (9) Thiếu số thì câu ra "sổ của số .". |
| `src/presentation/shop/shared/accountQuestions.texts.ts` | `sẽ được thêm vào sổ của số điện thoại` | *Tài khoản không có số:* Máy này đang có ${count} khoản. Các khoản này sẽ được thêm vào sổ của tài khoản vừa đăng nhập và không tách ra lại được. Nếu máy khác đã ghi cùng những khoản này thì sẽ bị tính hai lần. *Có số: giữ câu cũ.* | (9) Câu `join` mắc cùng lỗi. |

Lời của câu hỏi `switch`, ghép ba câu:

| Câu | Có số | Không có số |
|---|---|---|
| 1, theo tài khoản cũ | Máy này đang giữ sổ của số điện thoại ${số cũ}. | Máy này đang giữ sổ của tài khoản khác. |
| 2, theo tài khoản mới | Đổi xong, máy chỉ hiện sổ của số ${số mới}. | Đổi xong, máy chỉ hiện sổ của tài khoản vừa đăng nhập. |
| 3, theo tài khoản cũ | Muốn xem lại sổ cũ phải đăng nhập lại số ${số cũ} và nhớ mật khẩu. | Muốn xem lại sổ cũ phải đăng nhập lại tài khoản cũ và nhớ mật khẩu. |

Nút giữ nguyên: Đổi sổ / Không. Câu `rejoin` chỉ hiện khi có số, nên không cần bản thứ hai.

### Nút "Lấy lại" sau khi sửa một khoản (10)

- Thông báo: giữ nguyên `ENTRY_FORM.changed` trong `src/presentation/shop/shared/entry.texts.ts`: Đã lưu thay đổi: ${số tiền}, ngày ${ngày}.
- Nút: Lấy lại. Bấm xong báo câu sẵn có: Đã lấy lại như cũ.

### Duyệt, giữ nguyên

- Hôm nay: "Ghi cho thứ ba, ngày 22/12". Ngày viết "22/12" chỉ dùng ở dòng này, vì phải nằm gọn một dòng; chỗ khác theo mục C.
- Hôm nay, khi còn sót: "Còn N thay đổi chưa lưu trữ trên tài khoản", trùng câu ở Cài đặt.
- Năm: "Quý 1", dòng nhỏ "tháng 1 đến 3".
- Thanh trên cùng của Kê khai: "Kê khai 2026"; trang rộng vẫn là "Kê khai thuế năm 2026".
- Quản trị: nhãn ô "Sắp xếp theo".
- Khôi phục: "Không mở được tệp này. Sổ đang có không đổi. Hãy chọn tệp khác."
- Chỉ chỗ nằm ngay cạnh, trong cùng một khung (ngoại lệ của mục H): "Bấm vào ô trên để gõ số tiền", "Bấm nút trên, điện
  thoại mở phần Lịch…", "số điện thoại bên trên" (quản trị), "con số dưới đây" (các bước báo doanh thu).

### Spec phải sửa theo mục I

Tìm bằng cách đọc, chưa chạy test.

| File | Đang ghim |
|---|---|
| `src/presentation/admin/shops/ShopsView-actions.spec.ts` | `Chưa sắp xếp` (hai chỗ) |
| `src/presentation/shop/month/notebook/NotebookGrid-days.spec.ts` | `Bỏ đánh dấu nghỉ ngày 3` |

### Tài khoản không có số điện thoại, phần Tài khoản (11)

Hiếm gặp: chỉ người quản trị sửa được, bằng nút "Đổi số điện thoại". Sửa xong thì đăng nhập được bằng số mới và sổ cũ
được lưu trữ tiếp. Vì vậy không bảo người dùng "đăng nhập lại" ngay; việc làm được ngay là "Sao lưu ra tệp".
Cột "Thay bằng" chỉ dùng khi tài khoản không có số; có số thì giữ câu cũ.

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/settings/account/account.texts.ts` | `Hãy đăng nhập lại để sổ tiếp tục được lưu trữ` | Sổ trên máy này là của tài khoản không có số điện thoại, nên chưa đăng nhập lại được. Những gì ghi thêm chỉ có trên máy này. Hãy liên hệ người quản trị để thêm số điện thoại. Trong lúc đó, nên bấm "Sao lưu ra tệp". | (11) Ô đăng nhập chỉ nhận số điện thoại, nên "Hãy đăng nhập lại" là việc không làm được. |
| `src/presentation/shop/settings/account/account.texts.ts` | `Chưa đổi tài khoản. Hãy đăng nhập lại` | Chưa đổi tài khoản. Tài khoản cũ không có số điện thoại nên chưa đăng nhập lại được. Hãy bấm "Sao lưu ra tệp" để giữ sổ cũ, rồi liên hệ người quản trị để thêm số điện thoại. | (11) Như trên. Việc tự làm được ngay đứng trước. |
| `src/presentation/shop/settings/account/account.texts.ts` | `Hãy bấm "Không", rồi đăng nhập lại` | Máy này còn ${waiting} thay đổi của tài khoản cũ chưa lưu trữ trên tài khoản. Đổi bây giờ thì những thay đổi này mất hẳn. Hãy bấm "Không", rồi bấm "Sao lưu ra tệp" trước. Muốn lưu trữ nốt sổ cũ, hãy liên hệ người quản trị để thêm số điện thoại cho tài khoản cũ. | (11) Như trên. Tiêu đề và nút giữ nguyên. |
| `src/presentation/shop/settings/account/account.texts.ts` | `otherDevice: 'Trên máy khác` | *Thêm câu riêng cho tài khoản không có số:* Tài khoản này không có số điện thoại nên chưa đăng nhập được trên máy khác. Hãy liên hệ người quản trị để thêm số. | (11) Không ẩn: đây là chỗ duy nhất báo có việc cần sửa khi vẫn đang đăng nhập. |
| `src/presentation/shop/settings/account/AccountStatus.vue` | `ACCOUNT_TEXTS.otherDevice` | *Chọn một trong hai câu theo `phone`. Vẫn ẩn khi bị khoá.* | (11) |
| `src/presentation/shop/settings/account/account.texts.ts` | `Chúng vẫn còn trên máy này, đăng nhập lại mới` | Còn ${waiting} thay đổi chưa lưu trữ trên tài khoản. Chúng vẫn còn trên máy này. Tài khoản này không có số điện thoại, nên đăng xuất rồi thì chưa đăng nhập lại được cho tới khi người quản trị thêm số. | (11) Người đang đăng nhập mà đăng xuất là tự khoá mình ở ngoài, phải biết trước khi bấm. |
| `src/presentation/shop/settings/account/account.texts.ts` | `cho tới khi đăng nhập lại. Muốn đăng nhập lại` | Sổ vẫn còn trên máy này. Tài khoản này không có số điện thoại, nên đăng xuất rồi thì chưa đăng nhập lại được cho tới khi người quản trị thêm số. Trong lúc đó, những gì ghi thêm chỉ có trên máy này. | (11) Như trên. |
| `src/presentation/shop/settings/account/useAccount.ts` | `ask(signOutQuestion(waiting.value))` | *Đưa thêm số điện thoại của tài khoản vào `signOutQuestion` để chọn câu.* | (11) |
| `src/presentation/shop/shared/accountQuestions.texts.ts` | `Muốn xem lại sổ cũ phải đăng nhập lại` | *Tài khoản cũ không có số:* Muốn xem lại sổ cũ phải liên hệ người quản trị để thêm số điện thoại cho tài khoản cũ, rồi đăng nhập lại. | (11) Thay ô cuối cột "Không có số" của bảng ghép câu `switch` ở trên. |

Duyệt, giữ nguyên: "Đang dùng tài khoản không có số điện thoại" (`usingNoPhone`).

## J. Sau khi người dùng đọc lại (2027-01-02)

**Chỗ nào J khác D–I thì theo J**, kể cả nút "Lấy lại sổ cũ" ở mục G và "Cách gõ số: …" đã duyệt ở mục H. Phần in
nghiêng là việc phải làm, không phải chữ trên màn. Số trong ngoặc là số mục trong bản đọc của vai `nguoi-dung`.

### Tài khoản

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/shared/accountQuestions.texts.ts` | `Máy này đang giữ sổ của số điện thoại` | Máy này đang giữ sổ của số điện thoại ${số cũ}. Sổ này đã lưu trữ xong trên tài khoản đó. | (2) "Chỉ hiện" nghe như sổ cũ bị xoá. Câu này đúng vì `JoinAccount` chỉ hỏi `switch` khi không còn thay đổi chờ; còn thì hỏi câu ở mục (13). Không viết "vẫn còn": tài khoản cũ có thể đã bị xoá. Hai câu sau giữ nguyên. |
| `src/presentation/shop/shared/accountQuestions.texts.ts` | `Máy này đang giữ sổ của tài khoản khác.` | Máy này đang giữ sổ của tài khoản khác. Sổ này đã lưu trữ xong trên tài khoản đó. | (2) Như trên, tài khoản cũ không có số. |
| `src/presentation/shop/shared/accountQuestions.texts.ts` | `thì sẽ bị tính hai lần.` | *Thêm vào cuối câu:* Bấm "Không" thì sổ vẫn còn nguyên trên máy này. | (5) Cùng lời với câu `rejoin`. Từ chối thì `JoinAccount` không đụng vào sổ. Dùng cho cả tài khoản không có số. |
| `src/presentation/shop/settings/account/account.texts.ts` | `Đổi bây giờ thì những thay đổi này mất hẳn` | *Có số:* Đổi bây giờ thì mất hẳn ${waiting} thay đổi của số ${số cũ} chưa lưu trữ trên tài khoản. Nên bấm "Không", đăng nhập lại số ${số cũ}, đợi hiện "Đã lưu trữ" rồi hãy đổi. Không đăng nhập lại được thì bấm "Không", rồi bấm "Sao lưu ra tệp" trước. *Không có số: theo mục I (11).* | (13) Mỗi câu một ý, việc nên làm đứng ngay sau. "Không đăng nhập lại được" gồm cả quên mật khẩu và bị khoá. Phải đợi "Đã lưu trữ", vì đăng nhập xong vẫn có thể chưa gửi được. |
| `src/presentation/shop/settings/account/account.texts.ts` | `'Sổ vẫn còn trên máy này. Hãy xem lại Wi-Fi hoặc 4G, có mạng lại ứng dụng sẽ tự lưu trữ.` | *Thêm vào cuối câu:* Thay đổi là những việc như ghi, sửa, xoá khoản hoặc sửa thông tin cửa hàng. | (12) Chỉ thêm ở Cài đặt; khung ở Hôm nay giữ ngắn. Viết "như" vì bộ đếm còn gồm ngày nghỉ, mức thuế, tổng sổ tay. |
| `src/presentation/shop/today/today.texts.ts` | `signedOut: 'Những gì ghi thêm chỉ mới có trên máy này'` | Máy này đã đăng xuất | (11) Tiêu đề nói chuyện chính trước. |
| `src/presentation/shop/today/today.texts.ts` | `Máy này đã đăng xuất. Vẫn ghi sổ được.` | Vẫn ghi sổ được, nhưng những gì ghi thêm chỉ mới có trên máy này. Hãy đăng nhập lại để lưu trữ trên tài khoản. | (11) Cùng lời với khung "bị khoá". |

### Lưu, sao lưu, khôi phục

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/shared/messages.texts.ts` | `restore: 'Lấy lại sổ cũ'` | Bỏ phần vừa khôi phục | (3) Người đổi máy tưởng "sổ cũ" là sổ trong tệp. Nút này chỉ bỏ hoặc trả lại những gì tệp đã đổi mà sau đó chưa ai sửa. |
| `src/presentation/shop/shared/messages.texts.ts` | `Đã khôi phục ${count} khoản từ tệp.` | Đã khôi phục ${count} khoản từ tệp. Sổ đang có ${total} khoản. | (3) Khôi phục là gộp, nên nói thêm cả sổ có bao nhiêu. Không viết "Đã thêm": khoản có sẵn thì chỉ trở lại như trong tệp. *`total`: xem việc trong code.* |
| `src/presentation/shop/shared/messages.texts.ts` | `trình duyệt đang chặn việc lưu` | Chưa lưu được việc vừa làm. Những gì đã lưu trước đó vẫn còn. Có thể bộ nhớ của máy đã đầy. Hãy xoá bớt ảnh hoặc video rồi thử lại. | (4) Ghi thất bại thì bản cũ trên máy không đổi. "Trình duyệt đang chặn" không giúp người đọc làm được gì. |
| `src/presentation/shop/settings/backup/backup.texts.ts` | `'Khôi phục là thêm các khoản trong tệp vào sổ đang có.` | Khôi phục là thêm các khoản trong tệp vào sổ đang có, không xoá khoản nào. Khoản nào đã sửa hoặc xoá sau khi sao lưu thì trở lại như trong tệp. Dùng khi đổi máy hoặc mất sổ. | (14) Trả lời trước câu "khoản đang có có mất không". |
| `src/presentation/shop/settings/backup/backup.texts.ts` | `Tệp có ${count} khoản, sẽ được thêm` | Tệp có ${count} khoản. Khôi phục là thêm các khoản này vào sổ đang có, không xoá khoản nào. Khoản nào đã sửa hoặc xoá sau khi sao lưu thì trở lại như trong tệp. *Câu thêm khi đang đăng nhập giữ nguyên.* | (14) Như trên. |
| `src/presentation/shop/settings/backup/backup.texts.ts` | `Khoản thứ ${position} trong tệp bị lỗi` | Tệp này bị hỏng. Sổ đang có không đổi. Nếu có bản sao lưu khác, hãy chọn tệp đó. | (15) Số thứ tự không giúp được người dùng. Câu đứng sau "Chưa khôi phục được." |

### Ghi sổ, Chép sổ tay, Năm

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `hint: 'Không bắt buộc. Gõ số tổng` | Không bắt buộc. Gõ số tổng đã cộng trong sổ tay để xem đã khớp với tổng trong ứng dụng hay chưa. *Thêm theo cách gõ đang chọn:* Gõ theo nghìn đồng: 40565 là 40.565.000 đồng. */* Gõ đủ số đồng: 40565000 là 40.565.000 đồng. | (1) Ô này cũng theo cách gõ đã chọn mà không nói. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `` `Cách gõ số: ${unit === 1000 `` | Cách chép (gõ theo nghìn đồng) */* Cách chép (gõ đủ số đồng) | (9) Bên trong còn cách thêm số và đánh dấu nghỉ. Nhãn ô chọn bên trong vẫn là "Cách gõ số". Thay câu đã duyệt ở mục H. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `Số lẻ dưới một nghìn thì dùng dấu phẩy` | *Thêm vào cuối câu:* Cách gõ này chỉ dùng khi chép sổ tay, ở các chỗ khác vẫn gõ đủ số đồng. | (10) Đúng theo code: `typingUnit` chỉ dùng ở màn này. Câu của "Gõ đủ số đồng" không cần. |
| `src/presentation/shop/year/year.texts.ts` | `` `Lệch sổ tay ${formatVnd(Math.abs(gap))}` `` | *`gap` lớn hơn 0:* Nhiều hơn sổ tay ${số tiền} *; nhỏ hơn 0:* Ít hơn sổ tay ${số tiền} | (8) Biết ngay bên nào nhiều hơn. |
| `README.md` | `hoặc "Lệch sổ tay" cho từng tháng` | *Chỉ thay phần nhãn:* nhãn "Khớp sổ tay", "Nhiều hơn sổ tay" hoặc "Ít hơn sổ tay" cho từng tháng. | (8) |
| `src/presentation/shop/shared/entry.texts.ts` | `Ngày có cả hai loại thì ghi thành hai khoản.` | Có cả tiền mặt và chuyển khoản thì ghi hai lần, mỗi loại một lần. | (24) Nói rõ hai loại nào. Giữ chỗ cũ, để không đẩy nút "Ghi vào sổ" ra khỏi màn. |
| `src/presentation/shop/shared/entry.texts.ts` | `removed: 'Đã xoá.'` | Đã xoá ${số tiền}, ngày ${ngày}. | (25) Cùng dạng với câu "Đã lưu thay đổi". *Xem việc trong code.* |
| `src/presentation/shop/shared/threshold.texts.ts` | `` const sold = `Đã bán được `` | *Bỏ biến này; hai dòng dưới viết đủ câu.* | (23) "Mức này" phải ngó lên tiêu đề mới hiểu. |
| `src/presentation/shop/shared/threshold.texts.ts` | `` `${sold} là vượt.` `` | Còn ${số tiền} nữa là vượt (đã được ${phần trăm}%). | (23) |
| `src/presentation/shop/shared/threshold.texts.ts` | `` `${sold} mới tới mức phải nộp thuế.` `` | Còn ${số tiền} nữa mới tới mức phải nộp thuế (đã được ${phần trăm}%). | (23) |

### Kê khai, Cài đặt

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/tax/tax.texts.ts` | `Không phải nộp thuế. Chỉ cần báo doanh thu một lần.` | Năm này không phải nộp thuế, chỉ cần báo doanh thu (mỗi năm một lần). | (16) "Một lần" đứng trơ nghe như một lần là xong mãi. Phần giải thích chữ đã nói mỗi năm nộp một lần. |
| `src/presentation/shop/tax/tax.texts.ts` | `` revenue: (year: number) => `Doanh thu năm `` | Doanh thu (tổng tiền bán được) năm ${year} | (21) Nối với "Tổng tiền bán được cả năm" ở màn Năm. Tên màn "Kê khai thuế" giữ nguyên. |
| `src/presentation/shop/tax/tax.texts.ts` | `title: 'Tờ khai 01/TKN-CNKD: từng ô điền gì'` | Từng ô của tờ khai điền gì | (20) Khớp nút "Xem từng ô của tờ khai điền gì"; nút và bước 5 giữ nguyên. |
| `src/presentation/shop/tax/tax.texts.ts` | `` `Bảng này dành cho cửa hàng tạp hoá `` | *Chỉ thay phần đầu:* Bảng này dành cho tờ khai mẫu 01/TKN-CNKD của cửa hàng tạp hoá bán tại một chỗ | (20) Mã mẫu chuyển vào trong. Phần còn lại của câu giữ nguyên. |
| `src/presentation/shop/tax/tax.texts.ts` | `'Tờ khai theo quý là mẫu 01/CNKD` | Hết mỗi quý, nộp tờ khai mẫu 01/CNKD. Hạn cuối là ngày cuối cùng của tháng ngay sau quý đó. | (19) Cùng nghĩa với câu cũ, không thêm ngày cụ thể vì app chưa có ở chỗ nào. |
| `src/presentation/shop/tax/tax.texts.ts` | `'Phải dùng hoá đơn điện tử, đăng ký` | Phải dùng hoá đơn điện tử. Hạn đăng ký là 30 ngày, tính từ ngày cuối của quý vượt mức. | (19) Như trên. |
| `src/domain/tax/guide.ts` | `Điện thoại đang dùng số đã đăng ký với thuế` | *Giữ dòng này, thêm một dòng ngay sau:* Chưa có tài khoản, quên mật khẩu hoặc không rõ số đã đăng ký thì hãy hỏi cán bộ thuế phường, xã trước khi làm tiếp. | (17) App đã có cách nói "hỏi cán bộ thuế phường, xã" ở màn Kê khai. |
| `src/domain/tax/guide.ts` | `'Trước khi nộp, ở màn «Chi tiết tờ khai»` | *Giữ chữ, đưa cả dòng lên ngay trước dòng* 'Bấm «Nộp tờ khai».' | (18) Việc làm trước thì đứng trước. **Cần người biết eTax xác nhận** màn «Chi tiết tờ khai» hiện trước khi bấm «Nộp tờ khai». |
| `src/presentation/shop/settings/settings.texts.ts` | `Điện thoại sẽ tự hiện lời nhắc` | Đến giờ đã chọn, điện thoại tự nhắc "Ghi tiền bán hàng hôm nay", ngày nào cũng nhắc. Đặt ở máy nào thì máy đó nhắc, nên hãy đặt trên điện thoại. | (22) Bốn câu còn hai, không mất ý nào cần làm. |

### Việc trong code

| File | Việc | Vì sao |
|---|---|---|
| `src/presentation/shop/month/notebook/NotebookCheck.vue`, `useNotebookCheck.ts` | `CHECK.hint` thành hàm nhận cách gõ đang chọn. Dưới ô hiện số đầy đủ của số đang gõ, ngay khi gõ, dạng 40.565.000 đ; ô trống hoặc gõ sai thì không hiện. | (1) Thấy ngay khi gõ nhầm đơn vị. |
| `src/application/settings/Messages.ts`, `src/application/backup/RestoreBackup.ts` | Lời báo `restored` mang thêm `total`: số khoản của cả sổ sau khi gộp. `count` vẫn là số khoản trong tệp. | (3) |
| `src/application/settings/Messages.ts` | Lời báo lỗi hiện 8 giây như lời báo có nút, thay vì 5 giây. | (4) Câu lỗi dài, 5 giây không đủ đọc. |
| `src/presentation/shop/year/MonthTableRow.vue` | Tháng có số khác sổ tay thì thêm nút "Chép sổ tay" (`MONTHS.copy`, phát `copy` sẵn có) trước nút "Xem tháng". Thử ở cỡ chữ "Rất to". | (8) Mở thẳng chỗ sửa được. |
| `src/presentation/shop/shared/EntryList.vue` | `ENTRY_LIST.removed` thành hàm nhận khoản vừa xoá. | (25) |
| `src/presentation/shop/settings/backup/backup.texts.ts` | Câu `bad-entry` không dùng `position` nữa: sửa kiểu và comment của `FILE_PROBLEMS`. Vị trí vẫn nằm trong lỗi in ra console. | (15) |

### Duyệt, giữ nguyên

- (6) Nút "Đặt lại như luật hiện nay": code đã lưu ngay khi bấm (`resetAndSave` trong `TaxRulesForm.vue`) và báo "Đã lưu mức
  thuế.". Không đổi thành "Điền lại…", vì như vậy mới sai.
- (7) "Chưa có tài khoản? Hãy liên hệ người quản trị.": cùng khung đăng nhập đã có "Không có tài khoản vẫn ghi sổ như thường."
  và không hiện số liên hệ là điều đã chốt ở mục A.
- (8) Khung "So với sổ tay": "Lệch … so với sổ tay." giữ nguyên, vì câu ngay sau nói rõ nhiều hơn hay ít hơn.
- (12) Tiêu đề "Còn N thay đổi chưa lưu trữ trên tài khoản", và khung này ở Hôm nay.
- (20) Nút "Xem từng ô của tờ khai điền gì".
- (21) Tên màn "Kê khai thuế", nhãn "Kê khai", việc "báo doanh thu"; "nộp tờ khai" chỉ dùng cho thao tác trên eTax Mobile.
- "Đã lấy lại như cũ." dùng chung cho nút "Lấy lại" và "Bỏ phần vừa khôi phục".
- Ba chỗ người đọc thấy rõ nhất, không sửa: câu chữ quanh ô ghi tiền ở Hôm nay, hộp hỏi khi đóng lúc đang gõ dở, câu trấn an
  đi kèm lỗi ("Sổ vẫn còn trên máy này", "Sổ đang có không đổi").

### Spec phải sửa theo mục J

Tìm bằng cách đọc, chưa chạy test.

| File | Đang ghim |
|---|---|
| `src/presentation/shop/shared/accountQuestions.texts.spec.ts` | `OF_OLD`, `OF_OTHER`, câu `join` |
| `src/presentation/shop/shared/messages.texts.spec.ts` | `Lấy lại sổ cũ`, `Đã khôi phục 12 khoản từ tệp.` |
| `src/presentation/shop/shared/AppToast.spec.ts` | `Lấy lại sổ cũ`; ca này còn tìm nút bằng chữ đầu `Lấy lại` |
| `src/application/backup/RestoreBackup.spec.ts` | `Đã khôi phục 2 khoản từ tệp.`; tên các ca có `"Lấy lại sổ cũ"` |
| `src/presentation/shop/settings/backup/BackupCard.spec.ts` | `Khoản thứ 2 trong tệp bị lỗi`, câu hỏi khôi phục, `Đã khôi phục 3 khoản từ tệp.` |
| `src/presentation/shop/shared/EntryList.spec.ts` | `Đã xoá.` |
| `src/presentation/shop/tax/TaxView-result.spec.ts` | `Không phải nộp thuế. Chỉ cần báo doanh thu một lần.` |

### Tài khoản không có số điện thoại: Sao lưu, Cài lên màn hình chính

Nối tiếp mục I (11). Câu dành cho tài khoản có số giữ nguyên; chọn câu theo `hasNoPhone` trong `shared/bookPlace.ts`.

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/settings/backup/backup.texts.ts` | `Hãy đăng nhập lại, hoặc sao lưu ra tệp.` | *Giữ câu này, thêm câu riêng khi không có số:* Máy này đã đăng xuất. Tài khoản không có số điện thoại nên chưa đăng nhập lại được, và những gì ghi thêm chỉ mới có trên máy này. Hãy bấm "Sao lưu ra tệp" để giữ một bản, rồi liên hệ người quản trị để thêm số điện thoại. | Nút "Mở phần sao lưu" ở Hôm nay dẫn tới đây. Việc tự làm được ngay đứng trước. |
| `src/presentation/shop/settings/backup/useBackup.ts` | `whyBackUp(bookPlace.value, stuckChanges.value)` | *Đưa thêm `hasNoPhone.value` để chọn câu. Chỉ đổi câu `signed-out`.* | |
| `src/presentation/shop/settings/installGuide.texts.ts` | `export function carryOver(place: BookPlace, canSignIn: boolean)` | *Nhận thêm "không có số". Khi đó `saved`, `unsaved`, `signed-out` dùng chung: tiêu đề `KEEP_TITLE`; dòng 1:* Tài khoản này không có số điện thoại nên chưa đăng nhập được ở ứng dụng mới. *dòng 2:* Bấm "Sao lưu ra tệp", rồi chọn "Lưu vào Tệp". Sau đó liên hệ người quản trị để thêm số. *`whenEmpty` dùng `RESTORE`. `locked` và `device` giữ nguyên.* | Ứng dụng mở từ màn hình chính phải đăng nhập lại từ đầu, kể cả khi trong Safari vẫn đang đăng nhập. |
| `src/presentation/shop/today/TodayNotices.vue` | `place === 'saved' ? NOTICES.installSaved` | *Không có số thì hiện `NOTICES.installCarry`, kể cả khi `saved`.* | `installSaved` bảo "hãy đăng nhập lại để thấy sổ". |
| `src/presentation/shop/settings/useSettingsView.ts` | `carryOver(bookPlace.value, hasAccounts)` | *Đưa thêm `hasNoPhone.value`.* | |

## K. Màn đăng nhập riêng (2027-01-02)

**Chỗ nào K khác D–J thì theo K.** Phần in nghiêng là việc phải làm, không phải chữ trên màn.

Để làm gì: "Tôi muốn đăng nhập tài khoản của mình để sổ được lưu trữ, mất máy hay đổi máy vẫn còn sổ, và xem được trên cả
điện thoại lẫn máy tính." Màn chỉ mở khi bấm "Đăng nhập" hoặc "Đăng nhập lại", không chặn lúc mở ứng dụng.

Nhắc một nút không có trên màn đang xem thì phải nói nút đó ở đâu.

### Chữ trên màn đăng nhập

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/signin/signin.texts.ts` | `Hiện mật khẩu đang gõ` | Hiện mật khẩu | Rớt chữ "gõ" ở cỡ "Rất to". Ô này nằm ngay dưới ô mật khẩu nên không cần nói thêm. |
| `src/presentation/shop/signin/signin.texts.ts` | `để lưu trữ xong sổ cũ.` | *Thêm vào cuối câu:* Không đăng nhập lại được thì bấm "Quay lại", rồi bấm "Sao lưu ra tệp" trong Cài đặt. | Câu này hiện sau khi bấm "Không", lúc lời dặn trong hộp hỏi đã mất. |
| `src/presentation/shop/signin/signin.texts.ts` | `Hãy bấm "Sao lưu ra tệp" để giữ sổ cũ` | *Chỉ thay phần này:* Hãy bấm "Quay lại", rồi bấm "Sao lưu ra tệp" trong Cài đặt để giữ sổ cũ | Màn đăng nhập không có nút sao lưu và không có thanh chọn màn. Phần ", rồi liên hệ người quản trị…" giữ nguyên. |
| `src/presentation/shop/signin/signin.texts.ts` | `Không đăng nhập lại được thì bấm "Không"` | *Chỉ thay câu này:* Không đăng nhập lại được thì bấm "Không", rồi sao lưu sổ ra tệp trong Cài đặt trước. | Như trên. Hộp hỏi chỉ nói việc và chỗ; câu hiện sau khi bấm "Không" nói từng nút. |
| `src/presentation/shop/signin/signin.texts.ts` | `Hãy bấm "Không", rồi bấm "Sao lưu ra tệp" trước.` | *Chỉ thay câu này:* Hãy bấm "Không", rồi sao lưu sổ ra tệp trong Cài đặt trước. | Như trên. |
| `src/presentation/shop/shared/signedOut.texts.ts` | `nên bấm "Sao lưu ra tệp".` | *Chỉ thay phần này:* nên bấm "Sao lưu ra tệp" trong Cài đặt. | Một câu dùng ở ba chỗ: Hôm nay, thẻ Tài khoản, màn đăng nhập. Chỉ Cài đặt có nút này; câu vẫn đúng khi đang ở Cài đặt. |

### Nhắc đăng nhập ở Hôm nay: ghép vào khung nhắc sao lưu

Để làm gì: "Tôi có tài khoản mà quên đăng nhập, muốn được nhắc sớm để sổ không chỉ nằm trên một máy."
Không thêm khung riêng. Khung nhắc sao lưu đã hiện đúng lúc đó: máy không gắn với tài khoản nào, sổ có từ một khoản, chưa
sao lưu lần nào hoặc đã 30 ngày. Giữ nguyên điều kiện này. Không cần nút tắt hẳn: người không có tài khoản không thấy thêm
khung nào, chỉ thêm một câu và một nút trong khung vốn có; sao lưu xong thì khung mất.

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/today/today.texts.ts` | `backupMore:` | *Giữ câu cũ, thêm khoá mới:* Có tài khoản thì chỉ cần đăng nhập, sổ sẽ tự lưu trữ trên tài khoản. *Thêm chữ nút:* Đăng nhập | Khung này đã nói "Sổ chỉ lưu trên máy này". |
| `src/presentation/shop/today/TodayNotices.vue` | `{{ NOTICES.backupMore }}` | *Thêm câu mới ngay sau, chỉ khi bản này có đăng nhập.* | Bản không có tài khoản thì không mời đăng nhập. |
| `src/presentation/shop/today/TodayNotices.vue` | `<BaseButton size="sm" @click="emit('open', 'backup')">` | *Giữ nút này, thêm nút "Đăng nhập" ngay sau, phát `signIn` sẵn có. Cùng điều kiện với câu mới.* | Đăng nhập xong thì về lại Hôm nay, khung tự mất. |
| `src/presentation/shop/today/useTodayNotices.ts` | `return { taxDue, backupDue, suggestInstall` | *Trả thêm `hasAccounts` (`sync !== null`), như `useSettingsView.ts`.* |  |
| `src/presentation/shop/today/TodayView.vue` | `:backup-due="backupDue"` | *Truyền thêm `hasAccounts`.* |  |

### Duyệt, giữ nguyên

- Nút "Quay lại" trên thanh trên: cùng nghĩa với "Quay lại" ở hộp hỏi khi đóng lúc gõ dở (về chỗ vừa rời, không mất gì), và
  hai nút không bao giờ hiện cùng lúc. Hộp hỏi trên màn đăng nhập dùng "Không".
- "Máy này đã đăng xuất" ở thẻ Tài khoản: cùng lời với Hôm nay, câu ngay sau nói sổ là của số nào.
- Tên màn "Đăng nhập", kể cả khi nút mở màn là "Đăng nhập lại".
- Thứ tự câu phụ: "Không có tài khoản vẫn ghi sổ như thường." ở trên ô nhập, để người không có tài khoản biết ngay là không
  cần làm; "Chưa có tài khoản?…" rồi "Quên mật khẩu?…" ở dưới nút. Hai câu dưới tách riêng để dễ tìm.
- Không thêm nút dẫn thẳng tới phần sao lưu ở màn đăng nhập: ca hiếm, và khung ở Hôm nay đã có "Mở phần sao lưu".

### Sau khi làm xong màn đăng nhập

**Chỗ nào phần này khác các phần trên của K thì theo phần này**, kể cả "Thứ tự câu phụ" ở danh sách duyệt ngay trên.

| File | Tìm | Thay | Vì sao |
|---|---|---|---|
| `src/presentation/shop/signin/signin.texts.ts` | `'Tài khoản của sổ này không có số điện thoại` | Sổ trên máy này là của tài khoản không có số điện thoại nên chưa đăng nhập lại được. Hãy liên hệ người quản trị để thêm số. | "Sổ này" là sổ nào thì màn đăng nhập không cho thấy. Mở đầu giống câu của tài khoản có số. |
| `src/presentation/shop/signin/signin.texts.ts` | `noAccount: 'Chưa có tài khoản?` | Quên mật khẩu hoặc chưa có tài khoản? Hãy liên hệ người quản trị. Chưa đăng nhập vẫn ghi sổ như thường. | Gộp hai câu, hết lặp. "Chưa đăng nhập" đúng cho cả người quên mật khẩu lẫn người không có tài khoản. |
| `src/presentation/shop/signin/signin.texts.ts` | `notNeeded: 'Không có tài khoản` | *Bỏ dòng này.* | Đã nằm trong câu gộp. |
| `src/presentation/shop/signin/SignInForm.vue` | `{{ SIGN_IN_TEXTS.forgot }}` | *Chỉ hiện khi `accountPhone !== null`.* | Máy đã có tài khoản chỉ cần câu "Quên mật khẩu?…", chữ giữ nguyên. |
| `src/presentation/shop/signin/SignInForm.vue` | `{{ SIGN_IN_TEXTS.notNeeded }}` | *Chỉ còn `SIGN_IN_TEXTS.noAccount`, điều kiện giữ nguyên.* | Mỗi máy chỉ thấy một đoạn dưới nút. |
| `src/presentation/shop/signin/signin.texts.ts` | `done: 'Đã đăng nhập.` | *Giữ câu này, thêm khoá mới làm lời mở đầu:* Chưa đăng nhập được. | Thanh thông báo hiện ở màn khác, phải nói trước đó là chuyện đăng nhập. |
| `src/presentation/shop/signin/useSignInView.ts` | `else notify('error', text)` | *Ghép lời mở đầu, một dấu cách, rồi `text`. Áp cho mọi lỗi đi qua `tellFailure`. Trên màn đăng nhập thì không ghép.* | Một chỗ sửa, đủ cả sáu lỗi: bốn câu `SIGN_IN_PROBLEMS`, `unreachable`, `unsaved`. |
| `src/presentation/shop/signin/signin.texts.ts` | `rồi bấm lại.'` | Chưa vào được mạng. Hãy xem lại Wi-Fi hoặc 4G rồi bấm "Đăng nhập". | Ở màn khác, "bấm lại" không rõ nút nào. Cùng lời với câu `unreachable`. |
| `src/presentation/shop/signin/signin.texts.ts` | `'Chưa làm được. Đợi vài phút` | Có lỗi chưa rõ nguyên nhân. Hãy đợi vài phút rồi bấm "Đăng nhập". Nếu vẫn không được, hãy liên hệ người quản trị. Sổ trên máy này không mất. | Như trên, và để không thành "Chưa đăng nhập được. Chưa làm được." |
| `src/presentation/shop/shared/entry.texts.ts` | `Đóng lại thì khoản này vẫn giữ số cũ` | *Chỉ thay "Đóng lại thì":* Bỏ số mới thì | Đúng cho cả đóng khung lẫn chuyển màn, và trùng tên nút "Bỏ số mới". Câu "Đóng lại thì số này mất." giữ nguyên, vì chỉ hỏi khi đóng khung. |
| `src/presentation/shop/signin/signin.texts.ts` | `tone: 'error' \| 'info'` | *Thêm `'warning'`. Trong file, dấu gạch đứng không có gạch chéo.* | Xem dòng dưới. |
| `src/presentation/shop/signin/useSignInView.ts` | `tellDeclined(SIGN_IN_TEXTS.notSwitched(old), 'error')` | *Đổi `'error'` thành `'warning'`. Chữ giữ nguyên.* | Khung vàng. Không có gì hỏng, người dùng vừa chọn đúng việc được khuyên nên không đỏ; nhưng còn thay đổi chưa lưu trữ và còn việc phải làm nên không chỉ là thông tin. Cùng màu với khung "Còn N thay đổi chưa lưu trữ…" ở Hôm nay. |

Duyệt nguyên:

- Sau khi bấm "Không", khung thông tin: "Chưa đăng nhập. Sổ trên máy này vẫn giữ nguyên. Bấm "Quay lại" để ghi sổ tiếp."
- Trên ô nhập, máy đã đăng xuất, có số: "Sổ trên máy này là của số ${số}."
- Dưới nút, máy đã đăng xuất: "Quên mật khẩu? Hãy liên hệ người quản trị. Trong lúc đó vẫn ghi sổ như thường."
- "Số điện thoại hoặc mật khẩu chưa đúng. Hãy gõ lại." và câu tài khoản bị khoá: đứng sau lời mở đầu vẫn xuôi.

## L. Sau đợt sửa giao diện di động (2027-01-02)

**Chỗ nào L khác D–K thì theo L**, kể cả tên hộp "Cách chép (…)" ở mục J và bốn câu lỗi đăng nhập ở mục K. Phần in
nghiêng là việc phải làm, không phải chữ trên màn. Tìm theo cột "Tìm", mỗi cụm chỉ có ở một dòng của file. Mã trong
ngoặc là mã trong báo cáo soát di động.

Rút chữ cho vừa màn thì được bỏ phần đã có ngay bên cạnh, không được bỏ phần cho biết số nghĩa là gì hoặc so với cái gì.

### Chép sổ tay

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `thousands: 'Gõ theo nghìn đồng'` | Theo nghìn đồng | (T13) Nhãn "Cách gõ số" đứng ngay trên. Giữ "Theo": "Nghìn đồng" đứng một mình nghe như đơn vị. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `full: 'Gõ đủ số đồng'` | Đủ số đồng | (T13) Như trên. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `{ strong: 'Thêm số nữa' }` | Thêm số | (T12) Câu hướng dẫn phải đúng tên nút. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `addFigure: 'Thêm số nữa'` | Thêm số | (T12) Dấu cộng và dãy số ngay đó đã nói là thêm nữa. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `Thêm một số nữa vào` | *Chỉ thay phần này:* Thêm số vào | (T12) Chữ cho trình đọc màn hình phải chứa đúng tên nút. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `titleWith: (unit: TypingUnit)` | *Tách làm hai. Tên hộp:* Cách chép *. Dòng nhỏ dưới tên, theo cách gõ đang chọn:* Gõ theo nghìn đồng */* Gõ đủ số đồng | (T8) Cách gõ vẫn thấy được khi hộp đang gập. |
| `src/presentation/shop/month/notebook/NotebookGrid.vue` | `:title="UNIT.titleWith(settings.typingUnit)"` | *Truyền tên hộp vào `title`, cách gõ vào `hint` sẵn có của `DisclosureBox`.* | (T8) |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `Tháng này đang có số tổng cả tháng` | Số tổng cả tháng: ${số tiền} | (T8) Cùng tên với thẻ "Số tổng cả tháng". Không có dấu chấm cuối. |
| `src/presentation/shop/month/notebook/notebook.texts.ts` | `Số đó đang được cộng thêm` | Số này được cộng thêm vào các ngày đã ghi. | (T8) Cùng lời với thẻ "Số tổng cả tháng". |
| `src/presentation/shop/month/notebook/useNotebookBoxes.ts` | `return parts.map(formatNumber).join(' + ')` | *Thêm tổng của ô vào cuối:* 12.345.000 + 2.345.000 = 14.690.000 đ | (T6) Áp cho cả hai cách gõ, chỉ khi ô có từ hai số. *Dấu cách sau "=" và trước "đ" là dấu cách không ngắt, để tổng không bị tách dòng.* |

### Năm, Kê khai

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/shared/threshold.texts.ts` | `Mức phải nộp thuế: trên ${shortVnd(threshold)} đồng một năm` | *Tách làm hai. Tiêu đề:* Mức phải nộp thuế *. Dòng chữ thường ngay dưới:* Trên ${mức} đồng một năm | (N7) Không viết "Cả năm bán trên…": đứng riêng thì nghe như năm nay đã bán được chừng đó. |
| `src/presentation/shop/shared/ThresholdCard.vue` | `:title="thresholdTitle(settings.threshold)"` | *Dùng tiêu đề cố định, thêm dòng mức ngay dưới tiêu đề, trước thanh tiến độ.* | (N7) Thẻ này có ở cả Năm và Kê khai. |
| `src/presentation/shop/year/year.texts.ts` | `'Đang xem' : 'Tháng cao nhất'` | Tháng cao nhất: tháng ${month} | (N4) *Bỏ tham số `picked`.* |
| `src/presentation/shop/year/year.texts.ts` | `Biểu đồ cột, bấm vào một tháng để xem số` | Biểu đồ cột tiền bán được từng tháng. Số tiền từng tháng có ở phần "Bảng 12 tháng". | (N4) Chữ cho trình đọc màn hình. |
| `src/presentation/shop/year/year.texts.ts` | `Bấm vào cột để xem số tiền.` | *Bỏ cả dòng `guide`, không thay câu khác.* | (N4) Tiêu đề và số dưới cột đã đủ. |
| `src/presentation/shop/year/year.texts.ts` | `bar: (month: number, total: number)` | *Bỏ dòng này.* | (N4) Cột không còn là nút. |
| `src/presentation/shop/year/YearChart.vue` | `@click="picked = month.month"` | *Cột thành hình, không phải nút; bỏ `picked`, kiểu khi rê chuột và dòng `CHART.guide`. Cả biểu đồ là `role="img"` với nhãn ở trên. Tháng cao nhất vẫn tô đậm.* | (N4) Cột rộng 20–28px, không đủ vùng chạm. |

Biểu đồ để làm gì: "Tôi muốn nhìn một cái là biết tháng nào bán được nhiều, tháng nào bán được ít."

### Cài đặt, khung bản mới, lỗi đăng nhập

| File | Tìm | Thay bằng | Vì sao |
|---|---|---|---|
| `src/presentation/shop/settings/settings.texts.ts` | `Đặt nhắc lúc ${spokenTime(time)}` | Đặt nhắc | (C3) Giờ đã có ở ô "Nhắc vào lúc" ngay trên. *`set` thành chữ cố định; sửa chỗ gọi trong `ReminderCard.vue`.* |
| `src/presentation/shop/app.texts.ts` | `Ứng dụng có bản mới. Những gì đã ghi vẫn còn nguyên.` | Ứng dụng có bản mới, sổ vẫn còn nguyên. | (H15) Ngắn hơn mà vẫn trả lời điều làm người ta ngại bấm. |
| `src/presentation/shop/signin/signin.texts.ts` | `Chưa vào được mạng.` | Chưa vào được mạng. Hãy xem lại Wi-Fi hoặc 4G rồi đăng nhập lại. | Câu này hiện cả ở màn khác, nơi nút có thể tên "Đăng nhập lại". Không nhắc tên nút thì đúng ở mọi màn. |
| `src/presentation/shop/signin/signin.texts.ts` | `Có lỗi chưa rõ nguyên nhân.` | Có lỗi chưa rõ nguyên nhân. Hãy đợi vài phút rồi đăng nhập lại. Nếu vẫn không được, hãy liên hệ người quản trị. Sổ trên máy này không mất. | Như trên. |
| `src/presentation/shop/signin/signin.texts.ts` | `unreachable: 'Chưa lấy được sổ` | Chưa lấy được sổ từ tài khoản. Hãy xem lại Wi-Fi hoặc 4G rồi đăng nhập lại. | Như trên. |
| `src/presentation/shop/signin/signin.texts.ts` | `unsaved: 'Không lưu được sổ` | Không lưu được sổ vào máy này, có thể bộ nhớ đã đầy. Hãy xoá bớt ảnh hoặc video rồi đăng nhập lại. | Như trên. |
| `src/presentation/shared/components/PageHeader.vue` | `<h1 class="title">{{ title }}</h1>` | *Ở Cài đặt, tên cửa hàng trên thanh trên không dùng `h1`; `h1` là "Cài đặt" trong trang. Các màn khác giữ nguyên.* | Trình đọc màn hình không coi tên cửa hàng là tên màn. |

### Duyệt, giữ nguyên

- (N6) "Nhiều hơn sổ tay …" / "Ít hơn sổ tay …": bỏ "sổ tay" thì không biết so với cái gì, dễ hiểu là so với tháng trước.
  Nhãn dài hai dòng thì sửa bằng bo góc.
- Cài đặt trên điện thoại: tiêu đề lớn "Cài đặt" trong trang, thanh trên hiện tên cửa hàng; chưa đặt tên thì hiện
  "Sổ doanh thu", như các màn khác.
- Dòng cộng hiện lúc đang gõ: "500 + 1.200 = 1.700.000 đ". Vế trái là đúng số đang gõ, để dò với sổ tay.
- `CHECK.hint`: "Gõ theo nghìn đồng: 40565 là…" / "Gõ đủ số đồng: 40565000 là…". Ở đó không có nhãn "Cách gõ số" nên phải
  có chữ "Gõ".
- Nút "Xoá số tổng đó" và hộp hỏi "Xoá số tổng cả tháng?".
- Nút "Đóng" trên thanh thông báo: cùng nghĩa với "Đóng" ở mục B.

### Mục B theo L

| Khái niệm | Tên dùng trên màn | Không dùng |
|---|---|---|
| Phần hướng dẫn ở màn Chép sổ tay | Cách chép; dòng nhỏ: Gõ theo nghìn đồng / Gõ đủ số đồng; ô chọn bên trong: Cách gõ số, hai lựa chọn: Theo nghìn đồng / Đủ số đồng | Cách gõ số (làm tên cả phần); Nghìn đồng (đứng một mình) |
| Mức 1 tỷ đồng | mức phải nộp thuế; tên thẻ: Mức phải nộp thuế, dòng dưới: Trên 1 tỷ đồng một năm | ngưỡng, mức chịu thuế, mức của thuế |
| Thêm một số vào ô đang chép | Thêm số | Thêm số nữa |
| Tổng của một ô có nhiều số | = 14.690.000 đ, sau dãy số | |
| Đặt lời nhắc hằng ngày | Đặt nhắc | Đặt nhắc lúc … (làm tên nút) |
| Làm lại việc đăng nhập, trong câu báo lỗi | rồi đăng nhập lại (không trích tên nút) | rồi bấm "Đăng nhập" |

### Spec phải sửa theo mục L

Tìm bằng cách đọc, chưa chạy test.

| File | Đang ghim |
|---|---|
| `src/presentation/shop/App-version.spec.ts` | `Ứng dụng có bản mới. Những gì đã ghi vẫn còn nguyên.` |
| `src/presentation/shop/month/notebook/NotebookGrid.spec.ts` | nút `Gõ đủ số đồng` |
| `src/presentation/shop/month/notebook/NotebookGrid-totals.spec.ts` | `pick('Gõ đủ số đồng')`, `pick('Gõ theo nghìn đồng')`; hai câu `THOUSANDS`, `FULL` giữ nguyên |
| `src/presentation/shop/month/notebook/NotebookGrid-touch.spec.ts` | `Thêm số nữa` |

Spec đăng nhập (`App-signin.spec.ts`, `SignInView.spec.ts`) so với hằng số trong `signin.texts.ts` nên không phải sửa chữ.

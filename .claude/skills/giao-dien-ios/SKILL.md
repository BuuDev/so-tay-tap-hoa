---
name: giao-dien-ios
description: Quy ước bố cục kiểu iOS và chuyển động cho app cửa hàng của Sổ doanh thu - vùng an toàn, thanh trên, thanh tab, nhóm danh sách, khung trượt, hộp hỏi, nút, token chuyển động. Dùng khi thêm hoặc sửa giao diện di động, component nền, hoặc bất kỳ hiệu ứng chuyển động nào.
---

# Giao diện kiểu iOS và chuyển động

Người dùng duyệt ngày 2027-01-02: bố cục theo quy ước iOS, thêm chuyển động nhẹ. Đi cùng `.claude/rules/luat-code.md`
(mục Vue và CSS, Component) và subagent `ux-nguoi-lon-tuoi`. Chỗ nào file này khác thói quen iOS thì theo file này:
người dùng chính là người lớn tuổi.

## Giữ nguyên, không đổi theo iOS

- Màu xanh của app, kể cả dải xanh ở thanh trên. Bộ biểu tượng Phosphor. Mọi câu chữ (bảng từ).
- Ba cỡ chữ Vừa / To / Rất to của app; cỡ chữ bằng `rem`. Không dùng `font: -apple-system-body` (nó theo cỡ chữ
  của iOS và tranh với ba cỡ của app). Phông: ngăn xếp hệ thống (`-apple-system`…), không tải phông San Francisco.
- Không dùng SF Symbols. Không giả lập vuốt mép để quay lại, không rung.
- Viền của nút phụ và ô nhập: giữ, vì viền là dấu hiệu "bấm được". Chỉ nút nền đặc mới không cần viền.
- Nút "Quay lại" và "Đóng" luôn có chữ. Chạm nền tối không đóng khung. Không vẽ thanh nắm trên khung trượt (không
  kéo được thì không vẽ).
- Thời gian hiện của thông báo: không rút ngắn.

## Bố cục

Con số dưới đây là ước lượng thông dụng của iOS; Apple không công bố chính thức. Đổi thì đổi ở token.

| Thành phần | Quy tắc |
|---|---|
| Vùng an toàn | Mọi thanh dính mép cộng `env(safe-area-inset-*)`; không viết cứng 34px. Chiều cao màn dùng `dvh`. |
| Lề ngang | `--gutter` (16px), `max(var(--gutter), env(safe-area-inset-left))`. |
| Thanh trên | `--topbar-h` = `max(44px, 2.8rem)` + vùng an toàn trên. Là chiều cao thanh nhỏ; bảng chép và `base.css` dựa vào nó. |
| Tiêu đề lớn | Chỉ ở Cài đặt, nằm trong nội dung cuộn (cuộn thì đi mất), `--text-large-title`. Hôm nay không có: nút "Ghi vào sổ" phải thấy được ngay khi mở màn, không thêm gì phía trên form. Tháng, Năm, Kê khai giữ bộ chuyển kỳ trong thanh. |
| Nút chính của màn | Thấy trọn khi mới mở màn ở 375×812 cỡ To (kể cả vùng an toàn 47/34). Ở Rất to được phép cuộn một lần. |
| Thanh tab | Luôn hiện, 5 tab. Nền trắng đặc (`--bar-bg: #ffffff`), không trong suốt, không blur: vai `ux-nguoi-lon-tuoi` thấy chữ của trang lộ mờ sau nhãn tab (2027-01-02). Tab đang chọn: giữ nền `--primary-soft`, chữ `--primary-dark`. |
| Nhóm danh sách | Nền trang `--bg`, nhóm nền `--surface` bo `--radius`, viền mảnh, không bóng. Hàng `min-height: var(--row-h)`, không `height`, để giãn theo chữ. Các hàng trong nhóm ngăn bằng đường kẻ, không lồng khung trong khung. |
| Bo góc | Nhóm/thẻ `--radius` 14px, nút/ô `--radius-control` 12px, khung trượt `--radius-sheet`. |
| Vùng chạm | Tối thiểu 44×44 (`--tap`); hai vùng chạm cách nhau ít nhất 12px. |
| Ô nhập | Chữ trong ô không dưới 16px (dưới mức đó iPhone tự phóng to khi gõ). |
| Hộp hỏi | Tối đa 3 nút. Đủ chỗ: nút chính bên phải. Xếp dọc: nút chính trên cùng, nút từ chối dưới cùng. **Ngoại lệ: câu hỏi có nút đỏ (việc làm mất dữ liệu) thì nút từ chối đứng trên, nút đỏ đứng dưới**, để ngón tay không rơi vào nút đỏ trước. Hàng nút dính đáy hộp, chỉ phần chữ cuộn. Hộp hỏi không có nút "Đóng" riêng: nút từ chối đã làm việc đó, và tiêu đề được dùng hết bề ngang. |
| Lưới | Không lồng `display: grid` trong grid và không thêm `container-type` ở component nền: WebKit tính bố cục rất chậm (đã đo 510 ms xuống 57 ms khi đổi sang flex). |
| Khung trượt | Một khung một lúc. Mở ra luôn ở đầu nội dung (`scrollTop = 0`). |
| Số tiền | Không bao giờ bị bẻ giữa chừng hay cắt: `white-space: nowrap`, cỡ chữ co theo chỗ, hoặc đưa nhãn/nút xuống dòng. Dấu cách trước "đ" trên màn là dấu cách không ngắt. |

## Chuyển động

Token ở `presentation/shared/styles/tokens.css`: `--ease-ios`, `--ease-out`, `--dur-press` (0,08s), `--dur-fast`
(0,2s), `--dur-push` (0,3s), `--dur-sheet` (0,35s), `--shift-push` (24px), `--press-scale` (0,97). Không viết số
thời lượng hay đường cong trực tiếp trong component. Chỉ động `transform` và `opacity`. Không thư viện ngoài.

| Chỗ | Kiểu | Thời lượng |
|---|---|---|
| Đổi tab | màn mới hiện dần, không dịch chuyển | `--dur-fast` |
| Mở màn đăng nhập / Quay lại | trượt `--shift-push` từ phải / từ trái + hiện dần | `--dur-push` / 0,25s |
| Khung trượt mở / đóng | `translateY(100%)` về 0, nền tối dần / trượt xuống | `--dur-sheet` / 0,25s |
| Hộp hỏi | scale 1,05 về 1 + hiện dần | `--dur-fast` |
| Nhấn nút, hàng bấm được | scale `--press-scale` + giảm opacity | xuống `--dur-press`, nhả `--dur-fast` |
| Thông báo | `translateY(12px)` + hiện dần | vào 0,25s, ra `--dur-fast` |
| Khối gập | xoay mũi tên, nội dung hiện dần; không động chiều cao | `--dur-fast` |
| Thanh chọn | đổi màu | 0,15s |

Luật đi kèm:

- `prefers-reduced-motion: reduce`: bỏ mọi dịch chuyển và co giãn, chỉ giữ hiện dần không quá 0,15s. Cuộn tự động
  (`scrollIntoView`) cũng phải bỏ `smooth`.
- Chuyển động không chặn thao tác: nút nhận chạm ngay khi màn đang vào.
- Không thêm chuyển động cho thao tác lặp nhiều (gõ số, chuyển ô trong bảng chép).

## Bẫy đã biết trong code

1. Đổi màn KHÔNG dùng `mode="out-in"`: `shop/shared/openPart.ts` tìm phần tử ngay sau một `nextTick`. Gỡ màn cũ
   ngay (`@leave="(_, done) => done()"`), chỉ động màn mới.
2. Đổi tab không dịch trục Y: `scrollIntoView` tính cả `transform` nên cuộn lệch.
3. Đóng `BaseSheet`: nội dung nằm trong `v-if`, nên phải có trạng thái "đang đóng", chờ xong chuyển động (kèm hẹn
   giờ dự phòng) mới `close()`. Môi trường không có chuyển động (test) phải đóng tức thì; không sửa kỳ vọng của
   `BaseSheet.spec.ts`.
4. `--topbar-h` và `--tabbar-h` được nhiều nơi dùng để tính vị trí dính (`NotebookTable`, `NotebookTotals`,
   `ToastBar`, `App.vue`, `base.css`). Đổi giá trị thì soát hết các nơi đó ở cả ba cỡ chữ.
5. Component nền dùng chung với trang quản trị: đổi thì chụp lại cả `/admin.html`.

## Kiểm trước khi báo xong

- Chụp và đo ở 360, 375, 390, 414, 430 × Vừa, To, Rất to (320 chỉ cần không tràn ngang); mở ảnh ra nhìn.
- Ở Rất to, thanh trên + thanh tab + vùng an toàn đã chiếm hơn một phần tư màn: mọi thứ thêm vào phải cuộn đi được.
- Tương phản chữ trên nền mờ từ 4,5:1.
- Thử với `prefers-reduced-motion`.
- Chưa thử được trên giả lập: bàn phím thật, vùng an toàn thật, độ mượt của nền mờ. Ghi «Chưa kiểm» và nhờ người
  dùng thử trên iPhone.

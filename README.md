# Sổ doanh thu

Ứng dụng ghi tiền bán hàng mỗi ngày của một cửa hàng tạp hoá, tổng kết theo tháng và năm, và dẫn từng bước
để báo doanh thu cho thuế (hộ kinh doanh). Làm cho người lớn tuổi dùng trên iPhone; dùng được cả trên máy tính.

## Các màn

| Màn | Dùng để |
|---|---|
| Hôm nay | Ghi tiền bán được hôm nay hoặc hôm qua, tiền mặt hay chuyển khoản |
| Tháng | Xem lịch tháng, ngày nào đã ghi; chép cả tháng từ sổ tay; ghi một số tổng cho cả tháng |
| Năm | Tổng 12 tháng, 4 quý, cả năm, so với mức phải nộp thuế (trên 1 tỷ đồng) |
| Kê khai | Các bước báo doanh thu trên eTax Mobile, in sổ doanh thu mẫu S1a-HKD, xuất Excel |
| Cài đặt | Cỡ chữ, tài khoản, thông tin cửa hàng, sao lưu ra tệp, khôi phục từ tệp, mức thuế |

## Chép lại sổ tay của những tháng đã qua

Vào màn Tháng, chọn **Chép sổ tay**. Mỗi ngày là một dòng, có ô tiền mặt và ô chuyển khoản.

- Gõ số rồi bấm Enter để xuống ngày kế tiếp. Rời ô là lưu, không cần bấm nút.
- Mặc định gõ theo nghìn đồng: `1250` là 1.250.000 đồng, `12,5` là 12.500 đồng. Đổi sang gõ đủ số đồng ở đầu bảng.
- Một ngày có nhiều dòng trong sổ thì gõ nối bằng dấu cộng: `500+300+1200`. Ứng dụng cộng và giữ lại từng số để dò.
- Gõ tổng tháng ghi trong sổ tay vào ô cuối bảng; ứng dụng báo khớp hay lệch bao nhiêu. Màn Năm cũng hiện
  nhãn "Khớp sổ tay", "Nhiều hơn sổ tay" hoặc "Ít hơn sổ tay" cho từng tháng.
- Ô đã chép thay cho mọi khoản ghi trước đó của đúng ngày và hình thức trả tiền đó.
- Số có dấu chấm hàng nghìn ngay khi gõ: `1660` hiện `1.660`.
- Ngày cửa hàng nghỉ: bấm nút **Nghỉ** dưới số ngày, hoặc gõ `n` vào ô rồi Enter. Ngày nghỉ không bị tính là
  ngày quên ghi; thanh tổng đếm số ngày đã ghi, ngày nghỉ và ngày còn thiếu.

## Nhắc ghi sổ mỗi ngày

Trong Cài đặt, mục **Nhắc ghi sổ mỗi ngày**: chọn giờ rồi bấm nút, iPhone hỏi thêm một sự kiện lặp hằng ngày
vào ứng dụng Lịch. Chỉ phải đặt một lần; đổi giờ hoặc tắt thì xoá sự kiện đó trong Lịch. Web app trên iPhone
không tự hẹn giờ bắn thông báo được nếu không có máy chủ, nên lời nhắc đi qua Lịch của máy.

## Chạy trên máy mình

```bash
pnpm install
pnpm dev          # mở http://localhost:5173
pnpm test         # kiểm tra phần tính toán
pnpm run build    # bản chạy thật nằm trong dist/
```

### Đo giao diện trên các cỡ điện thoại

```bash
pnpm exec playwright install webkit    # một lần cho mỗi máy; pnpm install không tự tải
pnpm run ui:check                      # thêm --shots <thư mục> để lưu ảnh từng màn
```

Lệnh tự build bản riêng vào thư mục tạm với địa chỉ Supabase giả (không đọc `.env.local`, không gọi ra ngoài), rồi mở
từng màn bằng WebKit ở năm cỡ máy từ 360 tới 430 và ba cỡ chữ, với một sổ mẫu có số dài và ghi chú dài. Có lỗi thì lệnh
kết thúc bằng mã khác 0. Nó kiểm:

- trang không cuộn ngang được (cỡ 320 chỉ kiểm điều này);
- số không bị cắt; ô chép có nhiều số nối bằng dấu cộng thì được kết bằng "…";
- nút và ô bấm được không nhỏ hơn 44px mỗi chiều;
- ở 375×812 cỡ To, có chừa tai thỏ và thanh dưới, nút "Ghi vào sổ" và "Lưu thay đổi" thấy trọn lúc mới mở.

Chỗ lệch được chấp nhận nằm trong `scripts/ui-check/exceptions.mjs`, mỗi chỗ kèm lý do. Lệnh này không kiểm được bàn
phím thật, vùng an toàn thật của iPhone, các hộp hỏi, trang quản trị và những màn phải đăng nhập; các thứ đó phải thử tay.

## Tài khoản: cùng một sổ trên điện thoại và máy tính

Đăng nhập có màn riêng, mở bằng nút **Đăng nhập** trong Cài đặt (mục **Tài khoản**) hoặc trong khung nhắc ở Hôm nay. Gõ số
điện thoại và mật khẩu; từ đó sổ tự lưu trữ trên tài khoản, và máy nào đăng nhập cùng số điện thoại cũng thấy cùng một sổ.

- Ứng dụng không có chỗ tự đăng ký: tài khoản do người quản trị tạo.
- Số điện thoại gõ có dấu cách, dấu chấm, gạch nối hay dạng `+84…` đều được. Mã số thuế không liên quan tới đăng
  nhập, chỉ là một ô trong Thông tin cửa hàng để in lên đầu sổ.
- Không có tài khoản, hoặc đang mất mạng, vẫn ghi sổ như thường. Có mạng lại thì ứng dụng tự lưu trữ.
- Lần đầu đăng nhập trên máy đã có sổ, ứng dụng hỏi có thêm sổ trên máy vào tài khoản không.
- Đăng xuất không xoá sổ trên máy.
- Cỡ chữ và cách gõ số là của từng máy; thông tin cửa hàng, mức thuế, ngày nghỉ, tổng sổ tay thì dùng chung.
- Mục Tài khoản chỉ hiện khi bản build có `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` (xem `.env.example`).

### Dựng phần máy chủ (một lần cho mỗi project Supabase)

1. Tạo project Supabase (nên chọn Singapore). Nối repo với project: `pnpm exec supabase link --project-ref <mã project>`.
2. Cấu hình đăng nhập nằm trong `supabase/config.jsonc`. Xem trước bằng `pnpm exec supabase config diff --remote`, rồi đưa
   lên bằng `pnpm exec supabase config push --remote`. Tệp này đặt ba điều, có thể kiểm lại trong mục Authentication:
   - **Tắt "Allow new users to sign up"**: không ai tự tạo tài khoản được.
   - **BẬT "Confirm email"** và "Secure email change": để cửa hàng không tự đổi được địa chỉ nội bộ sinh từ số điện thoại.
     Tài khoản do trang quản trị tạo đã được xác nhận sẵn nên vẫn đăng nhập được ngay.
   - Mật khẩu dài ít nhất 8 ký tự.
3. Tạo bảng và quyền: `pnpm exec supabase db push --remote --dry-run` để xem trước, rồi chạy lại không có `--dry-run`.
   Cũng có thể dán lần lượt các tệp trong `supabase/migrations/` vào SQL Editor.
4. Đưa phần quản trị lên: `pnpm exec supabase functions deploy admin --remote --use-api` (giữ nguyên việc kiểm tra JWT).
5. Tạo người quản trị đầu tiên: vào Authentication, Users, Add user, dùng email thật, mật khẩu dài và chọn
   "Auto Confirm User"; rồi trong SQL Editor thêm id của người đó vào bảng `admins`. Tài khoản nào không có trong bảng
   này đều được coi là một cửa hàng.
6. Chép `.env.example` thành `.env.local`, điền Project URL và khoá anon (Settings, API). Không dùng khoá `service_role`.

### Hạn mức mỗi cửa hàng

Mỗi cửa hàng lưu trữ được tối đa 30.000 dòng (tính cả dòng đã xoá) và 5 MB ghi chú, để một cửa hàng không làm đầy
database chung.
Vượt mức thì máy chủ từ chối với lỗi `shop quota exceeded`; sổ trên máy của cửa hàng vẫn còn và vẫn ghi được, chỉ là
những khoản mới chưa lưu trữ được.

Ngoài ra máy chủ giới hạn từng lần ghi:

- Một lệnh ghi hoặc sửa tối đa 1.000 dòng, quá thì bị từ chối với lỗi `too many rows in one write`. Ứng dụng gửi mỗi
  lần 500 dòng.
- Mã của một dòng (`id`) dài tối đa 64 byte. Mã do ứng dụng sinh dài nhất 36 ký tự.
- Mỗi cửa hàng ghi từng lệnh một; lệnh nào phải chờ quá 3 giây thì bị từ chối, ứng dụng tự gửi lại sau.
- Phần thông tin một tài khoản tự ghi về mình (`user_metadata`) tối đa 4 KB.

### Trang quản trị

Mở `/admin.html` trên máy tính, đăng nhập bằng email quản trị. Ở đó xem danh sách cửa hàng, tạo tài
khoản, đặt lại mật khẩu, đổi số điện thoại, khoá, mở khoá và xoá tài khoản. Trang không hiện số tiền của cửa hàng nào.
Xoá tài khoản là xoá hẳn sổ trên tài khoản, không lấy lại được; máy của cửa hàng vẫn còn bản sổ trên máy đó.

## Đưa lên Vercel

Project Vercel tên `so-doanh-thu-tap-hoa` (framework Vite, lệnh build `pnpm run build`, thư mục `dist`), đã nối với
repo GitHub này.

- Bản chạy thật: https://so-doanh-thu-tap-hoa.vercel.app, ai có địa chỉ cũng mở được. Đẩy code lên `main` là bản này
  tự đổi theo.
- Bản xem thử: mỗi nhánh đẩy lên có một địa chỉ riêng, phải đăng nhập Vercel mới mở được. Muốn thử code chưa đẩy lên
  thì chạy `vercel deploy --environment preview`.
- Hai biến `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` đặt cho cả Production, Preview và Development, cùng trỏ vào
  một project Supabase duy nhất: bản chạy thật, bản xem thử và `pnpm dev` dùng chung một database thật.
- Muốn thử thì tạo một cửa hàng thử riêng ở trang quản trị, thử xong thì bấm "Xoá tài khoản" của đúng
  cửa hàng đó, cũng ở trang quản trị. Không thử bằng tài khoản của cửa hàng thật.
- `.vercelignore` giữ mọi tệp `.env*` (trừ `.env.example`) và các tệp riêng của máy không bị tải lên.

## Đưa lên iPhone

iPhone không cài được bằng tệp, nên ứng dụng phải nằm ở một địa chỉ web có HTTPS. Bản build là các tệp tĩnh,
đặt ở đâu cũng chạy (đường dẫn trong bản build là đường dẫn tương đối).

1. Chạy `pnpm run build`.
2. Đưa thư mục `dist/` lên một nơi chứa trang tĩnh miễn phí, ví dụ Cloudflare Pages (kéo thả thư mục `dist`
   vào trang tạo dự án) hoặc GitHub Pages.
3. Trên iPhone, mở địa chỉ đó bằng **Safari**, bấm nút Chia sẻ, chọn **Thêm vào Màn hình chính**.
4. Từ đó luôn mở ứng dụng bằng biểu tượng ở màn hình chính. Sau lần mở đầu tiên, ứng dụng chạy không cần mạng.

Trên máy Mac: mở cùng địa chỉ bằng Safari, chọn Tệp, rồi **Thêm vào Dock**.

Khi sửa ứng dụng, build lại và đưa `dist/` lên lần nữa; máy đã cài tự lấy bản mới ở lần mở sau khi có mạng.
Dữ liệu đã ghi không bị ảnh hưởng.

## Dữ liệu

- Chưa đăng nhập: sổ chỉ nằm trong `localStorage` của thiết bị, không gửi đi đâu. Đã đăng nhập: sổ vẫn nằm trên thiết bị
  và được lưu trữ thêm trên Supabase.
- Ứng dụng ở màn hình chính của iPhone và trang mở trong Safari là hai kho riêng. Xoá biểu tượng ứng dụng là
  mất sổ trên máy đó.
- **Sao lưu ra tệp** (màn Cài đặt) mở bảng chia sẻ của iPhone để gửi một tệp `.json` qua Zalo, AirDrop hoặc
  lưu vào Tệp. Đây vừa là bản sao lưu, vừa là cách chuyển sổ sang máy khác.
- **Khôi phục từ tệp** cộng tệp đó vào sổ đang có, có hỏi lại trước: khoản trùng lấy theo tệp, khoản mới thì thêm,
  khoản đã xoá mà còn trong tệp sẽ có lại.
- Khi máy chưa gắn với tài khoản, ứng dụng nhắc sao lưu nếu chưa sao lưu lần nào hoặc đã từ 30 ngày.

## Phần thuế

Viết theo quy định đang áp dụng đầu năm 2027:

- Nghị định 68/2026/NĐ-CP, sửa bởi Nghị định 141/2026/NĐ-CP: doanh thu cả năm từ 1 tỷ đồng trở xuống không
  phải nộp thuế giá trị gia tăng và thuế thu nhập cá nhân, nhưng vẫn phải báo doanh thu chậm nhất ngày 31/01
  năm sau.
- Thông tư 89/2026/TT-BTC: mẫu 01/TKN-CNKD (thông báo doanh thu).
- Thông tư 152/2025/TT-BTC: sổ doanh thu mẫu S1a-HKD, ba cột Ngày tháng, Diễn giải, Số tiền.
- Bán hàng hoá khi vượt 1 tỷ: thuế giá trị gia tăng 1% doanh thu, thuế thu nhập cá nhân 0,5% phần vượt.

Mức 1 tỷ và hai tỷ lệ thuế sửa được trong Cài đặt, mục "Mức thuế". Các bước bấm trên eTax Mobile nằm trong
`src/domain/tax/guide.ts`, còn bảng "từng ô của tờ khai 01/TKN-CNKD điền gì" nằm trong
`src/domain/tax/formFields.ts`; khi eTax Mobile đổi tên nút hay đổi mẫu thì sửa ở đó.

Bảng từng ô viết cho cửa hàng bán hàng hoá tại một chỗ, cả năm không quá 1 tỷ: chọn nhóm ngành "Phân phối,
cung cấp hàng hóa", gõ tổng doanh thu vào ô (2) và ô (6), các ô số thuế hệ thống thuế tự để 0. Cách điền ô (3) và ô (6)
cho hộ chưa vượt mức phải nộp thuế chưa có văn bản nào nói rõ; bảng làm theo các bài hướng dẫn thực hành cuối năm 2026.

Số thuế ứng dụng tính khi vượt mức chỉ là ước chừng. Ứng dụng chưa in được sổ S2a-HKD dành cho hộ vượt 1 tỷ.

## Cấu trúc mã

Mã chia năm tầng theo clean architecture. Tầng trong không biết gì về tầng ngoài; `src/architecture.spec.ts`
kiểm điều đó mỗi lần chạy test.

```
src/
  domain/            luật nghiệp vụ thuần: không trình duyệt, không Vue, không gói ngoài
    revenue/         khoản thu, tổng tháng và năm, lịch tháng, chép sổ tay, ngày nghỉ, dòng sổ S1a, Excel, sao lưu
    tax/             mức phải nộp thuế, ước thuế, hạn nộp, các bước eTax, từng ô tờ khai
    account/         số điện thoại, mật khẩu, sổ đang nằm ở đâu, danh sách cửa hàng
    settings/        thông tin cửa hàng và các lựa chọn, giá trị mặc định
    reminder/        tệp lịch nhắc ghi sổ
    shared/          tiền, ngày tháng, đọc số bằng chữ
  application/       mỗi thao tác một tệp, không biết trình duyệt hay Supabase
    revenue/         ghi, xoá, lấy lại, chép sổ tay, số tổng cả tháng, ngày nghỉ
    backup/          sao lưu ra tệp, khôi phục từ tệp
    account/         đăng nhập, đăng xuất, lưu trữ sổ lên tài khoản
    admin/           việc của trang quản trị
    settings/        cài đặt, chuyển màn, lời báo
    ports/           giao kèo với bên ngoài: kho khoản thu, tài khoản, quản trị, thiết bị, đồng hồ
  infrastructure/    phần hiện thực các giao kèo đó
    localStorage/    sổ và cài đặt nằm trong trình duyệt
    supabase/        đăng nhập, lưu trữ trên tài khoản, gọi phần quản trị
    browser/         bảng chia sẻ, tải tệp, chép, in
  composition/       nơi nối dây: shop.ts và sync.ts cho sổ của cửa hàng, admin.ts cho trang quản trị
  presentation/
    shop/            mỗi màn một thư mục: today, month, year, tax, settings, signin
      shared/        mảnh giao diện biết nghiệp vụ, dùng ở nhiều màn
    admin/           trang quản trị: login, shops, account
    shared/          components/ là component nền (có README riêng), styles/ là màu, cỡ chữ, khoảng cách
  main.ts            khởi động ứng dụng của cửa hàng
  admin.ts           khởi động trang quản trị
supabase/            bảng, quyền (migrations/) và phần quản trị chạy trên máy chủ (functions/admin/)
scripts/make-icons.mjs   tạo lại biểu tượng ứng dụng trong public/
scripts/ui-check/        đo giao diện trên các cỡ điện thoại
```

Chiều phụ thuộc: `presentation` → `composition` → `application` → `domain`, và `infrastructure` → `application/ports`
→ `domain`. Chữ hiện trên màn nằm trong các tệp `*.texts.ts` cạnh màn dùng nó.

Muốn đổi nơi lưu sổ: viết một kho mới theo giao kèo trong `application/ports/` rồi đưa nó vào `composition/`. Luật
tính và các màn không phải sửa.

Ứng dụng hiện viết cho một cửa hàng bán hàng hoá. Mở cho ngành khác (dịch vụ, ăn uống) cần thêm nhóm ngành
và tỷ lệ thuế tương ứng vào `domain/tax/`.

## Hình và biểu tượng

- Biểu tượng trong ứng dụng: Phosphor Icons (giấy phép MIT).
- Hình minh hoạ 3D: Fluent Emoji của Microsoft (giấy phép MIT).
- Chữ: Be Vietnam Pro (giấy phép OFL).

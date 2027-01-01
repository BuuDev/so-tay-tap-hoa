# Luật code mặc định

Người dùng yêu cầu ngày 2027-01-02: source theo clean architecture, có bộ luật code mặc định. Mọi người làm (kể cả
subagent) theo file này khi viết hoặc sửa code. Luật nào đã có máy kiểm thì ghi nhãn; còn lại người soát kiểm.

Nhãn: **[spec]** `src/architecture.spec.ts` đang kiểm · **[spec+]** spec kiến trúc mở rộng (đã kiểm từ 2027-01-02) ·
**[type]** `pnpm run type-check` · **[lint]** `pnpm run lint` (ESLint, từ 2027-01-02) · **[quy ước]** người soát.

## Tầng nào được import tầng nào

| Tầng | Được import | Kiểm |
|---|---|---|
| `domain/` | chỉ `domain/`, không gói ngoài | [spec] |
| `application/` | `domain/`, `application/`, `vue` (chỉ `ref`, `shallowRef`, `reactive`, `computed`, kiểu `Ref`) | [spec]; tên của vue [lint] |
| `infrastructure/` | `domain/`, `application/`, chính nó, gói ngoài | [spec] |
| `composition/` | mọi tầng trừ `presentation/` | [spec+] |
| `presentation/` | `composition/`, kiểu và hàm thuần của `domain/`, chính nó, gói giao diện | [spec]; gói [spec+] |
| `main.ts`, `admin.ts` | `composition/`, `presentation/` | [spec+] |

- `@supabase/*` chỉ ở `infrastructure/supabase/` và `supabase/functions/`. [spec+]

## Cấu trúc thư mục đích (người dùng duyệt ngày 2027-01-02)

Năm tầng giữ nguyên; bên trong mỗi tầng chia theo nghiệp vụ. File mới đặt theo cấu trúc này; file cũ chuyển dần
theo kế hoạch chuẩn hoá.

```
src/
  domain/          revenue/ tax/ account/ settings/ reminder/ shared/
  application/
    revenue/       RecordEntry, RemoveEntry, notebook, monthTotal
    backup/        ExportBackup, RestoreBackup
    account/       SignIn, SignOut, sync
    admin/         shops, password
    settings/      settings, navigation, messages
    ports/         book.ts account.ts admin.ts device.ts clock.ts
  infrastructure/  localStorage/ supabase/ browser/
  composition/     shop.ts admin.ts            (mỗi app một nơi nối dây)
                   (trang quản trị chỉ import admin.ts; import shop.ts là mở luôn sổ của cửa hàng)
  presentation/
    shop/          today/ month/ year/ tax/ settings/   (mỗi màn một thư mục)
                   shared/  (component biết nghiệp vụ, dùng ở nhiều màn: EntryForm, EntryList, AmountInput…)
    admin/         login/ shops/
    shared/        components/ (component nền)  styles/ (tokens.css, base.css)
  main.ts  admin.ts
supabase/          functions/admin/  migrations/
```

## Mỗi tầng chứa gì

- `domain/`: luật, phép tính, kiểm hợp lệ, nội dung nghiệp vụ. Không trình duyệt [spec]; không tự lấy giờ hay số
  ngẫu nhiên, phải nhận qua tham số [spec+]. Đúng: `easyPassword(pick)`. Sai: `reportingYear(today = todayLocal())`.
- `application/`: thao tác của người dùng (use case), trạng thái và cổng (`ports.ts`). Không câu chữ cho màn.
- `infrastructure/`: hiện thực cổng, đổi lỗi bên ngoài thành lỗi của app. Không luật nghiệp vụ.
- `composition/`: chỉ chọn hiện thực và nối dây. Không câu chữ, không tính toán, không nghe sự kiện trình duyệt.
- `presentation/`: hiện dữ liệu, nhận thao tác, chọn câu chữ. Không tự sửa danh sách khoản, không cộng tiền, không
  quyết định theo luật thuế. Đúng: `thresholdStatus(total, threshold)`. Sai: `total > settings.threshold`.
- Một luật chỉ viết ở một nơi. Thấy mình viết lại một điều kiện đã có ở màn khác thì đưa nó xuống `domain/`.

## Chữ, giờ, trình duyệt

- Câu trên màn nằm ở `presentation/`, theo `.claude/rules/bang-tu.md`. Tầng dưới trả mã, màn đổi mã thành câu bằng
  `Record<Mã, string>` như `presentation/admin/problems.ts`; thêm mã mà quên câu thì type-check báo. [type]
- Ngoại lệ được nằm ở `domain/`: hướng dẫn thuế, chữ trong sổ in, CSV và tệp lịch, `METHOD_LABEL`.
- Chữ nằm trong dữ liệu đã lưu (`'Cộng: '`, id `thang-…`, `ngay-…`, tên tệp `nhac/…`) không bao giờ đổi.
- Lưu trữ, mạng, chia sẻ, in, `crypto`, giờ hiện tại: qua cổng, hiện thực ở `infrastructure/`. Màn chỉ tự đụng DOM
  để focus, cuộn, nghe sự kiện của chính nó. [spec+]

## Cổng và lỗi

- Cổng mô tả bằng từ của app, không lộ kiểu của Supabase. Comment ghi rõ khi nào ném lỗi.
- Ném lỗi có mã (`AuthError`, `AdminError`) khi cổng không làm được việc.
- Trả union khi đó là kết quả bình thường người gọi phải xử lý (`EnterResult`, `DeliverResult`).
- Một mã không vừa ném vừa trả; ngoại lệ phải ghi lý do tại chỗ.
- Không nuốt lỗi: báo cho người dùng hoặc `console.error`. Không in `error.message` lên màn. `catch {}` rỗng bị cấm. [lint]

## Tên

- Tên trong code và comment bằng tiếng Anh; chữ trên màn bằng tiếng Việt.
- File TS `camelCase.ts`; file chứa đúng một class thì mang tên class đó (`RecordEntry.ts`); component
  `PascalCase.vue`, màn `*View.vue`, logic của màn `use….ts`, test `*.spec.ts`.
- Hàm hỏi đúng/sai `is…`; hàm tạo `create…`; nối dịch vụ `connect…`. Đặt tên theo nghiệp vụ, không theo kỹ thuật.

## TypeScript

- `strict` và `noUncheckedIndexedAccess` luôn bật [type]. Không `any`, không `@ts-ignore`. [lint]
- Dữ liệu từ ngoài vào là `unknown`, đi qua hàm kiểm như `isEntry`, `normalizeSettings`. `as` chỉ ở chỗ đó, ở
  `event.target` và ranh giới thư viện.
- Không thêm `!` mới nếu kiểm được bằng điều kiện. [lint, mức cảnh báo]
- Hàm xuất khẩu ghi kiểu trả về, trừ hàm `create…` có kiểu suy ra được xuất kèm (`Sync`, `Admin`). [lint]

## Vue và CSS

- `<script setup lang="ts">`; props và emits có kiểu. [lint]
- Template chỉ hiện và gọi hàm; biểu thức dài đưa vào `computed`.
- Component mới: script tối đa 150 dòng, cả file 300. File đang vượt thì không làm dài thêm; đụng tới thì tách.
- Màu, bo góc, bóng lấy từ token trong `presentation/shared/styles/tokens.css`; cỡ chữ dùng `rem` để theo cỡ chữ người dùng chọn. Bản in được
  dùng `#000`.
- Kiểu dùng chung ở `presentation/shared/styles/base.css`, kiểu riêng trong `<style scoped>`.

## Component: nhỏ, dùng lại được, tách logic khỏi giao diện

Người dùng chốt ngày 2027-01-02: component dễ tái sử dụng, tách nhiều file con, không dồn vào một file, logic và
giao diện để riêng, quản lý theo hướng đối tượng.

- **Ba loại component**, không trộn:
  - *Nền* (`presentation/shared/components/`): nút, ô nhập, hộp thoại, thẻ, thanh chọn, dòng thông báo. Không biết
    nghiệp vụ, không gọi `composition/`; chỉ nhận `props`, phát `emits`, có `slot`. Dùng được ở cả app cửa hàng lẫn
    trang quản trị.
  - *Tính năng* (cạnh màn dùng nó): ghép component nền, nhận dữ liệu qua `props`, không tự lấy dữ liệu.
  - *Màn* (`*View.vue`): nơi duy nhất gọi logic của màn rồi truyền xuống.
- **Logic của màn nằm ở file riêng** `useTênMàn.ts` cạnh file `.vue` (ví dụ `month/useMonthView.ts`): trạng thái,
  giá trị tính sẵn, hàm xử lý thao tác. File `.vue` chỉ còn template, kiểu dáng và vài dòng gọi `use…`.
  Script của một `.vue` quá 60 dòng là dấu hiệu phải tách.
- **Chữ của màn nằm ở file riêng** `tênMàn.texts.ts` cạnh màn, không rải trong template.
- **Một thư mục cho mỗi màn**: `TodayView.vue`, `useTodayView.ts`, `today.texts.ts`, các component con, spec.
- Thấy một khối giao diện lặp lần thứ hai thì tách thành component; lặp ở hai màn thì đưa lên `shared/`.
- Component nền phải có vùng chạm tối thiểu 44px và theo cỡ chữ người dùng chọn, để màn nào dùng cũng đúng.

## Hướng đối tượng: dùng ở đâu

- **Cổng là `interface`; hiện thực là `class … implements`** ở `infrastructure/` (ví dụ
  `class SupabaseBookGateway implements BookGateway`), nhận phụ thuộc qua constructor.
- **Mỗi thao tác của người dùng là một `class` ở `application/`** với một hàm `execute(…)`, nhận cổng qua constructor
  (ví dụ `class RecordEntry`, `class RestoreBackup`). Một class một việc.
- **Dịch vụ giữ trạng thái** (sổ, đồng bộ, phiên đăng nhập) là `class` ở `application/`, trạng thái để `private`,
  lộ ra ngoài bằng thuộc tính chỉ đọc.
- **`domain/` giữ kiểu dữ liệu thuần và hàm thuần**, không dùng class cho dữ liệu: sổ được lưu và gửi đi dưới dạng
  JSON, class sẽ mất hàm khi đọc lại. Class chỉ dùng cho lỗi (`AuthError`) và khi một khái niệm có luật đi kèm
  trạng thái.
- **Logic của màn là composable (`use…`)**, không phải class: Vue theo dõi thay đổi qua `ref`/`computed`, bọc trong
  class dễ mất theo dõi. Composable gọi các class ở `application/` qua `composition/`.
- Không kế thừa nhiều tầng; ưu tiên ghép (truyền đối tượng vào constructor). Không singleton tự tạo: chỉ
  `composition/` tạo đối tượng.

## Kích thước, comment, định dạng

- Hàm tối đa khoảng 40 dòng (trừ hàm `create…` và bảng nội dung). Một file một lý do để sửa.
- Comment nói lý do và ràng buộc, không kể lại code.
- Không dấu chấm phẩy, nháy đơn, thụt 2 khoảng, dòng tối đa 120 ký tự.

## Test

- Do subagent tester của osdlc-kit viết. Spec đặt cạnh file được kiểm. Tên ca là một câu tiếng Anh tả hành vi, kèm
  mã tiêu chí nếu có (`AC-…`).
- Luật domain, thao tác application và adapter mới đều phải có test. Test application dùng cổng giả.
- Refactor không được sửa kỳ vọng của test cũ; chỗ chưa có test thì viết ca ghi lại hành vi hiện tại TRƯỚC khi chuyển code.
- Chạy test loại trừ `.claude/` (thư mục đó có thể chứa bản sao repo của việc khác).

## Edge Function

- `index.ts` chỉ nối Deno và Supabase; lệnh và luật ở `core.ts`, nhận phụ thuộc qua `AdminDeps`.
- File `domain/` mà function import thì không được import gì [spec+]; đổi file đó phải deploy lại function.
- Hằng số chép từ migration (trần dòng, trần ghi chú) phải có test so với migration. [spec+]

## Thêm tính năng theo thứ tự

1. Luật và kiểu ở `domain/`. 2. Cổng nếu cần thứ bên ngoài. 3. Thao tác ở `application/`. 4. Adapter ở
`infrastructure/`. 5. Nối ở `composition/`. 6. Màn và chữ ở `presentation/`. Đổi bảng thì làm skill `doi-bang` trước.

## Chỗ đang lệch, đã biết (không làm lệch thêm)

Đợt chuẩn hoá 2027-01-02 đã dọn phần lớn; còn lại:

- `composition/sync.ts` chưa gộp vào `composition/shop.ts`: gộp thì mọi spec màn hình import `shop` sẽ tạo client
  Supabase thật (vitest đọc được `.env.local`). Lý do ghi trong file; giữ tách.
- `AmountInput.vue` 165 dòng (mục tiêu 150).
- Cảnh báo `!` còn trong spec và vài chỗ ở code (`pnpm run lint` liệt kê); không thêm mới.
- `no-empty` của ESLint không bắt `catch` chỉ chứa chú thích hay `.catch(() => {})`: người soát kiểm.
- Định dạng: `pnpm run format` (Prettier) trước khi báo xong; `format:check` phải sạch.

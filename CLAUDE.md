# Sổ doanh thu tạp hoá — luật làm việc

PWA ghi doanh thu cho hộ kinh doanh, người dùng chính là người lớn tuổi trên iPhone. Đang chuyển từ
"chỉ lưu trên máy" sang "có tài khoản, đồng bộ giữa điện thoại và laptop" bằng Supabase, host trên Vercel.

## Cách làm việc: agent chính giao việc, subagent opus làm

Người dùng chốt ngày 2027-01-01, áp dụng cho mọi phiên, không cần nhắc lại.

- **Agent chính** (phiên nói chuyện với người dùng) chỉ làm bốn việc: hiểu yêu cầu, lên plan, giao việc, đọc kết quả
  rồi báo lại. Không tự viết code sản phẩm, không tự chạy lệnh thực thi (build, migration, deploy, kiểm thử màn hình).
- **Mọi việc thực thi giao cho subagent** bằng công cụ Agent với `model: "opus"`: viết và sửa code, chạy lệnh, kiểm
  thử, deploy, soát. Kể cả tester của osdlc-kit và các subagent của dự án (`rls-auditor`, `ux-nguoi-lon-tuoi`, `ba`, `nguoi-dung`).
- **Lời giao việc phải tự đứng được**: mục tiêu, bối cảnh đã biết, file liên quan, việc không được làm (commit, push,
  production…), và dạng kết quả trả về. Việc độc lập thì giao song song trong một lượt.
- Agent chính vẫn tự làm: đọc code để lên plan, sửa tài liệu làm việc (`CLAUDE.md`, `.claude/`), ghi bộ nhớ, và hỏi
  người dùng khi cần quyết định.
- **Nếu bạn là subagent** đang đọc file này: bạn là người làm, không giao tiếp cho subagent khác.
- Việc không hoàn tác được hoặc hướng ra ngoài (push, deploy production, migration lên production, xoá dữ liệu) vẫn
  phải có lời người dùng trong lượt đó, dù ai làm.

## Lệnh

```bash
pnpm test            # vitest, phải xanh trước khi báo xong
pnpm run type-check  # vue-tsc
pnpm run lint        # ESLint, phải 0 lỗi
pnpm run format      # Prettier; format:check phải sạch
pnpm run build       # type-check + build ra dist/
pnpm run ui:check    # đo giao diện di động (cần WebKit: pnpm exec playwright install webkit); chạy khi đổi giao diện
```

## Các tầng (src/architecture.spec.ts kiểm)

- `domain/` — luật nghiệp vụ thuần, không import gì ngoài domain.
- `application/` — thao tác của người dùng theo nghiệp vụ (`revenue/`, `backup/`, `account/`, `admin/`, `settings/`) và các cổng (`ports/`). Không biết localStorage hay Supabase.
- `infrastructure/` — hiện thực cổng: `localStorage/`, `browser/`, `supabase/`.
- `composition/` — nơi duy nhất chọn hiện thực nào được dùng.
- `presentation/` — Vue. Gọi `composition/` và dùng kiểu, hàm thuần của `domain/`; không gọi thẳng
  `application/` hay `infrastructure/`.

Client Supabase chỉ được import trong `infrastructure/supabase/`.

**Luật code mặc định** (người dùng chốt ngày 2027-01-02): mọi code viết hoặc sửa theo `.claude/rules/luat-code.md` —
tầng nào chứa gì, chữ và giờ đặt ở đâu, cổng và lỗi, tên, TypeScript, Vue, CSS, test. Lời giao việc cho subagent
viết code phải nhắc đọc file đó.

## Quyết định đã chốt

- Đăng nhập: số điện thoại (10 số, bắt đầu bằng 0) + mật khẩu ≥ 8 ký tự và không dễ đoán, qua Supabase Auth với
  email nội bộ sinh từ số điện thoại (đuôi `.invalid`; "Confirm email" và xác nhận hai chiều khi đổi email đều BẬT,
  để tiệm không tự đổi được địa chỉ nội bộ — tài khoản do quản trị tạo được đánh dấu xác nhận sẵn). Người dùng chốt ngày 2027-01-01,
  thay cho mã số thuế vì khó nhớ. Mã số thuế chỉ còn là một ô trong thông tin cửa hàng.
- Không tự đăng ký (`enable_signup: false`): tài khoản do người quản trị tạo ở trang `/admin.html` qua Edge Function
  `admin` (người dùng chốt ngày 2027-01-01). Quản trị là tài khoản có tên trong bảng `admins`; mọi tài khoản khác
  là tiệm. Trang quản trị không hiện số tiền của tiệm nào. Mỗi tiệm có trần 30.000 dòng và 5 MB ghi chú;
  mỗi lệnh ghi tối đa 1.000 dòng, `id` của dòng tối đa 64 byte, `user_metadata` tối đa 4 KB.
- Luật số điện thoại, mật khẩu và tên miền nội bộ chỉ có một nguồn: `src/domain/account/`. Edge Function import
  thẳng các file đó, nên chúng không được import gì, và đổi luật thì phải deploy lại function. Số điện thoại là thông
  tin nhiều người biết, không bao giờ dùng nó một mình để cho xem dữ liệu.
- Chưa đăng nhập thì app vẫn chạy y như bản chỉ lưu trên máy.
- Offline trước: màn hình đọc/ghi localStorage; đồng bộ chạy nền. Xem skill `dong-bo`.
- `fontScale`, `typingUnit`, `lastBackup` là của từng máy, không đồng bộ.

## Dữ liệu và quyền

- Mọi thay đổi bảng hoặc policy đi qua file trong `supabase/migrations/`, theo skill `doi-bang`.
- Bảng nào cũng bật RLS, điều kiện theo `auth.uid()`. Frontend chỉ dùng khoá anon; khoá `service_role`
  không được xuất hiện trong repo hay biến `VITE_*`.
- Sau mỗi thay đổi bảng hoặc policy, giao subagent `rls-auditor` soát trước khi báo xong.

## Phát hành

- Theo skill `phat-hanh`. Chỉ có một project Supabase và nó là database thật (người dùng chốt ngày 2027-01-02):
  production, bản xem thử và `pnpm dev` đều dùng chung. Thử thì dùng tiệm thử riêng, xong thì xoá.
- Merge vào `main` là deploy production. Việc đó, cùng migration / `config push` / `functions deploy` lên
  Supabase, chỉ làm khi người dùng yêu cầu đúng việc đó trong lượt hiện tại.

## Chữ trên màn hình

Người dùng chốt ngày 2027-01-02, thay cho cách gọi "cất lên mạng" trước đó:

- Tiếng Việt chuẩn, phổ thông, thân thiện; dùng từ người ta đã quen ở ứng dụng ngân hàng, Zalo, điện thoại:
  "Lưu", "Đã lưu", "Lưu trữ", "Sao lưu", "Khôi phục", "Xuất tệp", "Đăng nhập". Việc lưu sổ lên tài khoản gọi là
  **lưu trữ**. Không tự đặt ẩn dụ riêng ("cất lên mạng"), không thuật ngữ kỹ thuật ("đồng bộ", "phiên", "máy chủ").
- Không giả định hoàn cảnh người dùng: không nhắc "con", "mẹ", "cháu", không coi người dùng là người lớn tuổi
  có người cài giúp. Người dùng ít, mỗi người tự dùng cho việc của mình.
- Mỗi khái niệm một tên ở mọi màn, theo bảng từ `.claude/rules/bang-tu.md` (do subagent `ba` giữ; người dùng chốt
  giọng mộc: "Gõ", "Ghi", "Không", "Lấy lại", "Chép sổ tay"; nơi bán hàng là "cửa hàng"; tên app là "Sổ doanh thu"). Tính năng nào không nói được "để làm gì"
  bằng một câu của người dùng thì chưa được thêm.
- Màn mới hoặc đổi chữ: giao `ba` (tên gọi, mục đích), `nguoi-dung` (đọc như người dùng thật) và
  `ux-nguoi-lon-tuoi` (cỡ chữ, vùng chạm, số bước) soát.

## Bộ công cụ của dự án

| Loại | Tên | Dùng khi |
|---|---|---|
| Skill | `doi-bang` | Thêm/sửa bảng, cột, policy, hàm SQL |
| Skill | `dong-bo` | Đụng tới lớp đồng bộ hoặc cách gộp dữ liệu |
| Skill | `phat-hanh` | Đưa bản mới lên Vercel |
| Skill | `giao-dien-ios` | Thêm/sửa giao diện di động, component nền, chuyển động |
| Subagent | `rls-auditor` | Soát quyền sau khi đổi bảng/policy (chỉ đọc) |
| Subagent | `ux-nguoi-lon-tuoi` | Soát cỡ chữ, vùng chạm, số bước cho người lớn tuổi (chỉ đọc) |
| Subagent | `ba` | Tính năng để làm gì, có trùng không; bảng từ dùng chung (chỉ đọc) |
| Subagent | `nguoi-dung` | Đọc màn như người dùng thật, bắt chữ khó hiểu hoặc gượng (chỉ đọc) |
| Workflow | `soat-truoc-phat-hanh` | Soát toàn bộ thay đổi trước một đợt phát hành lớn |

Test do subagent tester của osdlc-kit viết (giao với `model: "opus"` theo mục Cách làm việc, thay cho model
ghi trong `tester.md`); việc lớn đi qua skill `osdlc-kit:task`.

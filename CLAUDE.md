# Sổ doanh thu tạp hoá — luật làm việc

PWA ghi doanh thu cho hộ kinh doanh, người dùng chính là người lớn tuổi trên iPhone. Đang chuyển từ
"chỉ lưu trên máy" sang "có tài khoản, đồng bộ giữa điện thoại và laptop" bằng Supabase, host trên Vercel.

## Lệnh

```bash
pnpm test            # vitest, phải xanh trước khi báo xong
pnpm run type-check  # vue-tsc
pnpm run build       # type-check + build ra dist/
```

## Các tầng (src/architecture.spec.ts kiểm)

- `domain/` — luật nghiệp vụ thuần, không import gì ngoài domain.
- `application/` — store và các cổng (`ports.ts`). Không biết localStorage hay Supabase.
- `infrastructure/` — hiện thực cổng: `localStorage/`, `browser/`, sắp có `supabase/`.
- `composition/` — nơi duy nhất chọn hiện thực nào được dùng.
- `presentation/` — Vue. Chỉ gọi `composition/`, không gọi thẳng `infrastructure/`.

Client Supabase chỉ được import trong `infrastructure/supabase/`.

## Quyết định đã chốt

- Đăng nhập: mã số thuế (10, 12 hoặc 13 số) + mật khẩu ≥ 8 ký tự, qua Supabase Auth với email nội bộ
  sinh từ mã số thuế. **Tạm chốt** — người dùng chưa xác nhận, hỏi lại trước khi làm màn đăng nhập.
- Mã số thuế là thông tin công khai: không bao giờ dùng nó một mình để cho xem dữ liệu.
- Chưa đăng nhập thì app vẫn chạy y như bản chỉ lưu trên máy.
- Offline trước: màn hình đọc/ghi localStorage; đồng bộ chạy nền. Xem skill `dong-bo`.
- `fontScale`, `typingUnit`, `lastBackup` là của từng máy, không đồng bộ.

## Dữ liệu và quyền

- Mọi thay đổi bảng hoặc policy đi qua file trong `supabase/migrations/`, theo skill `doi-bang`.
- Bảng nào cũng bật RLS, điều kiện theo `auth.uid()`. Frontend chỉ dùng khoá anon; khoá `service_role`
  không được xuất hiện trong repo hay biến `VITE_*`.
- Sau mỗi thay đổi bảng hoặc policy, giao subagent `rls-auditor` soát trước khi báo xong.

## Phát hành

- Theo skill `phat-hanh`. Deploy production và chạy migration lên project Supabase production chỉ làm
  khi người dùng yêu cầu đúng việc đó trong lượt hiện tại.

## Chữ trên màn hình

- Tiếng Việt, lời thường ngày, không thuật ngữ ("đồng bộ" → "cất lên mạng", "đăng nhập" giữ nguyên).
- Màn mới hoặc đổi chữ: giao subagent `ux-nguoi-lon-tuoi` soát.

## Bộ công cụ của dự án

| Loại | Tên | Dùng khi |
|---|---|---|
| Skill | `doi-bang` | Thêm/sửa bảng, cột, policy, hàm SQL |
| Skill | `dong-bo` | Đụng tới lớp đồng bộ hoặc cách gộp dữ liệu |
| Skill | `phat-hanh` | Đưa bản mới lên Vercel |
| Subagent | `rls-auditor` | Soát quyền sau khi đổi bảng/policy (chỉ đọc) |
| Subagent | `ux-nguoi-lon-tuoi` | Soát màn và chữ cho người lớn tuổi (chỉ đọc) |
| Workflow | `soat-truoc-phat-hanh` | Soát toàn bộ thay đổi trước một đợt phát hành lớn |

Test do subagent tester của osdlc-kit viết; việc lớn đi qua skill `osdlc-kit:task`.

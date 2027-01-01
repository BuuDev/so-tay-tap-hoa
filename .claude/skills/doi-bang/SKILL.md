---
name: doi-bang
description: Thêm hoặc sửa bảng, cột, policy RLS, hàm SQL của Supabase cho sổ doanh thu. Dùng trước khi viết bất kỳ file nào trong supabase/migrations hoặc đổi kiểu dữ liệu gửi lên Supabase.
---

# Đổi bảng dữ liệu

Đổi bảng hoặc quyền là việc lớn dù nhỏ: gọi `osdlc-kit:task` trước, trình plan, rồi mới làm theo các bước dưới.

## Các bước

1. **Một thay đổi, một file mới** trong `supabase/migrations/`, tên `YYYYMMDDHHMMSS_viec_gi.sql`.
   Không sửa file đã chạy trên bất kỳ project nào; sai thì viết file mới để sửa.
2. **Trong cùng file đó** phải có đủ:
   - `alter table … enable row level security`;
   - policy riêng cho từng lệnh `select`, `insert`, `update`, `delete`, vai trò `authenticated`,
     điều kiện `shop_id = (select auth.uid())`; `insert` và `update` có `with check`;
   - cột chủ sở hữu có `default auth.uid()` để client không phải tự gửi;
   - index cho cột dùng trong policy và trong câu kéo dữ liệu (`shop_id, updated_at`).
3. **Tiền** là `bigint` đồng nguyên, có `check (amount > 0)`. **Ngày** là `date`. Thời điểm là `timestamptz`.
   Ràng buộc trong bảng phải khớp `isEntry` ở `src/domain/revenue/entry.ts`.
4. **Thời điểm sửa do server đặt**: `updated_at` gán bằng trigger, không tin đồng hồ của máy người dùng.
5. **Không xoá thật** dòng doanh thu: đặt `deleted_at`. Xem skill `dong-bo`.
6. **Kiểu TypeScript** của dòng trong bảng đặt ở `src/infrastructure/supabase/`, kèm hàm chuyển qua lại
   với kiểu của `domain/`. `domain/` không biết tên cột.
7. **Thử trên project dev** trước. Ghi lại lệnh đã chạy và kết quả.
8. **Giao `rls-auditor`** soát; sửa hết mục nó chứng minh được rồi mới báo xong.

## Không làm

- Không chạy migration lên project production khi người dùng chưa yêu cầu đúng việc đó.
- Không đưa khoá `service_role` hay mật khẩu database vào repo, file `.env` được commit, hay biến `VITE_*`.
- Không tạo view, hàm `security definer` hay bảng công khai để "tra mã số thuế" — đó là đường dò tài khoản.

## Báo cáo

Nêu: file migration, bảng và policy đã đổi, đã chạy trên project nào, kết quả `rls-auditor`.

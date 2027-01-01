---
name: phat-hanh
description: Đưa bản mới của sổ doanh thu lên Vercel - kiểm trước, deploy bản xem thử, thử trên máy thật, rồi mới lên production. Dùng khi người dùng muốn deploy, phát hành, đưa lên host, hoặc hỏi bản đang chạy là bản nào.
---

# Phát hành lên Vercel

## Hai môi trường

| | Vercel | Supabase | Ai dùng |
|---|---|---|---|
| Xem thử | Preview (mỗi nhánh một link) | project dev | mình thử |
| Chạy thật | Production (`main`) | project production | người dùng thật |

Biến môi trường đặt trên Vercel cho từng môi trường: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
Ở máy mình chúng nằm trong `.env.local` (không commit).

## Các bước

1. `pnpm test`, `pnpm run type-check`, `pnpm run build` — cả ba phải qua. Nêu số ca test đã chạy.
2. Đợt này có migration mới: đã chạy trên project dev và `rls-auditor` đã soát (skill `doi-bang`).
3. Deploy bản xem thử: `vercel deploy` (không có `--prod`). Ghi lại link.
4. Thử trên link xem thử, ở iPhone thật nếu có:
   - mở được, ghi một khoản, tắt mạng vẫn ghi được;
   - đăng nhập trên máy thứ hai thấy khoản vừa ghi;
   - thêm vào Màn hình chính rồi mở từ biểu tượng.
5. Lên production **chỉ khi người dùng yêu cầu đúng việc đó trong lượt này**:
   chạy migration lên project production trước, rồi `vercel deploy --prod` (hoặc gộp vào `main` nếu
   repo đã nối Git với Vercel).
6. Sau khi lên: mở link production, kiểm `sw.js` đã đổi tên cache, ghi thử một khoản bằng tài khoản thử.

## Lùi lại

Bản mới hỏng: `vercel rollback` về bản trước. Migration không lùi bằng cách xoá file; viết migration mới
để sửa. Vì vậy migration phải tương thích với bản frontend cũ: thêm cột trước, bỏ cột sau một đợt.

## Báo cáo

Link xem thử, những gì đã thử ở bước 4 và kết quả, những gì chưa thử được và cách thử tay.

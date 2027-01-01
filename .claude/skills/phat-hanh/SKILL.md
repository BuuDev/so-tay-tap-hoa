---
name: phat-hanh
description: Đưa bản mới của sổ doanh thu lên Vercel - kiểm trước, deploy bản xem thử, thử trên máy thật, rồi mới lên production. Dùng khi người dùng muốn deploy, phát hành, đưa lên host, hoặc hỏi bản đang chạy là bản nào.
---

# Phát hành lên Vercel

## Một database cho tất cả

Người dùng chốt ngày 2027-01-02: chỉ có MỘT project Supabase (ref `mkwiekqzfdiqnzutygdb`, tên trong bảng điều
khiển còn là `so-doanh-thu-dev`) và nó là database THẬT. Production, mọi bản xem thử trên Vercel và `pnpm dev`
ở máy đều đọc ghi vào đó.

| | Vercel | Ai dùng |
|---|---|---|
| Xem thử | Preview (mỗi nhánh một link, phải đăng nhập Vercel) | mình thử |
| Chạy thật | Production (`main`) → `so-doanh-thu-tap-hoa.vercel.app` | các tiệm |

- Biến `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` đặt trên Vercel cho cả Preview lẫn Production; ở máy nằm
  trong `.env.local` (không commit).
- Thử trên bản xem thử hay ở máy: tạo một tiệm thử riêng ở trang quản trị, thử xong thì xoá tài khoản đó trong
  Supabase. Không đăng nhập bằng tài khoản của tiệm thật để thử.
- Migration, `config push`, `functions deploy` chạy thẳng lên dữ liệu thật: mỗi lần đều cần người dùng đồng ý
  trong lượt đó, và migration phải chạy được khi bảng đã có dữ liệu.
- Push hoặc merge vào `main` là deploy production ngay (Vercel nối Git).

## Các bước

1. `pnpm test`, `pnpm run type-check`, `pnpm run build` — cả ba phải qua. Nêu số ca test đã chạy.
2. Đợt này có migration mới: `rls-auditor` đã soát file (skill `doi-bang`) TRƯỚC khi chạy lên database.
3. Deploy bản xem thử: `vercel deploy` (không có `--prod`). Ghi lại link.
4. Thử trên link xem thử, ở iPhone thật nếu có:
   - mở được, ghi một khoản, tắt mạng vẫn ghi được;
   - đăng nhập trên máy thứ hai thấy khoản vừa ghi;
   - thêm vào Màn hình chính rồi mở từ biểu tượng.
5. Lên production **chỉ khi người dùng yêu cầu đúng việc đó trong lượt này**:
   chạy migration lên database trước (thêm trước, bỏ sau), rồi mở pull request vào `main` và merge.
6. Sau khi lên: mở link production, kiểm `sw.js` đã đổi tên cache, ghi thử một khoản bằng tài khoản thử.

## Lùi lại

Bản mới hỏng: `vercel rollback` về bản trước. Migration không lùi bằng cách xoá file; viết migration mới
để sửa. Vì vậy migration phải tương thích với bản frontend cũ: thêm cột trước, bỏ cột sau một đợt.

## Báo cáo

Link xem thử, những gì đã thử ở bước 4 và kết quả, những gì chưa thử được và cách thử tay.

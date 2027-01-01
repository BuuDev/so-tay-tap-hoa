---
name: dong-bo
description: Luật của lớp đồng bộ sổ doanh thu giữa các máy qua Supabase - offline trước, gộp theo dòng, xoá mềm, đưa sổ cũ lên tài khoản. Dùng khi viết hoặc sửa code đồng bộ, cách gộp dữ liệu, hoặc khi điều tra lỗi mất/nhân đôi/sống lại dòng.
---

# Đồng bộ sổ giữa các máy

## Những điều luôn phải đúng

1. **Ghi là xong ngay trên máy.** Màn hình chỉ đọc/ghi qua `EntryRepository` / `SettingsRepository`
   chạy trên localStorage. Mất mạng, chưa đăng nhập, Supabase lỗi: người dùng vẫn ghi được và không thấy lỗi chặn.
2. **Không bao giờ mất một dòng đã ghi.** Dòng chưa đẩy lên được thì nằm trong hàng chờ lưu ở localStorage,
   còn đó sau khi tắt app. Đăng xuất khi hàng chờ còn dòng phải hỏi lại.
3. **Gộp theo từng dòng, theo `id`.** Hai máy cùng sửa một dòng: bản tài khoản nhận sau cùng thắng.
   Hai máy thêm hai dòng khác nhau: giữ cả hai. Dòng máy này đã sửa mà chưa gửi thì không bị bản kéo về đè.
4. **Xoá là đặt `deleted_at` trên tài khoản.** Sổ trên máy không giữ dòng đã xoá: lớp đồng bộ so sổ trước và
   sau mỗi lần ghi (`diffBook`) để biết dòng nào bị bỏ, rồi gửi dấu xoá. Máy chỉ gửi dòng chính nó đã đổi,
   nên bản cũ nằm trên máy khác không làm dòng đã xoá sống lại. Ngoại lệ có chủ ý: máy khác **sửa** đúng
   dòng đó lúc chưa biết nó bị xoá thì bản sửa thắng (nhờ vậy nút "lấy lại như cũ" sau khi xoá vẫn chạy).
5. **Kéo theo mốc.** Mỗi máy nhớ `updated_at` lớn nhất đã nhận và chỉ kéo dòng mới hơn mốc đó.
   Mốc chỉ tiến sau khi dòng đã ghi xong vào localStorage.
6. **Đẩy lại được nhiều lần.** Đẩy là `upsert` theo `id`; gửi trùng không tạo dòng mới.
7. **Lần đăng nhập đầu trên máy đã có sổ**: hỏi "Đưa sổ trên máy này lên tài khoản?". Đồng ý thì gộp:
   dòng hai bên cùng có lấy theo tài khoản, dòng chỉ máy có được gửi lên. Không đồng ý thì giữ nguyên sổ trên máy và không đăng nhập.
8. **Đổi tài khoản trên cùng máy**: hỏi lại, rồi máy chỉ còn sổ của tài khoản sau; sổ của tài khoản trước
   không được lẫn sang. Đăng xuất không xoá sổ trên máy, và hàng chờ vẫn được giữ cho lần đăng nhập lại.
   Ngoại lệ: tài khoản sau có id khác nhưng CÙNG số điện thoại hợp lệ (cửa hàng bị xoá rồi tạo lại) thì không
   phải đổi tài khoản: hỏi và gộp như điều 7, không bỏ dòng nào trên máy. Hai tài khoản đều không có số thì không
   coi là cùng số.
9. **Cài đặt của tiệm** (tên, chủ hộ, mã số thuế, địa chỉ, mức thuế, `taxSteps`, `notebookTotals`, `daysOff`)
   đồng bộ; `fontScale`, `typingUnit`, `lastBackup` ở lại từng máy.

## Khi nào chạy

Mở app, quay lại tab, có mạng lại, và sau mỗi lần ghi (gom lại vài giây). Không cần realtime.

## Đặt code ở đâu

- Luật gộp thuần: `src/domain/revenue/sync.ts` (`diffBook`, `applyRemote`, `joinBooks`) và phần cài đặt dùng
  chung ở `src/domain/settings/settings.ts` (`SHARED_KEYS`, `joinSharedSettings`).
- Hàng chờ, mốc, lịch chạy, luồng đăng nhập/gộp/đổi tài khoản: `src/application/sync.ts`, nói chuyện qua
  `AuthGateway`, `RemoteBook`, `SyncStateRepository` trong `ports.ts`.
- Store báo thay đổi của người dùng qua `onBookChanged` / `onShopChanged`; dữ liệu kéo về đi vào bằng
  `receiveEntries` / `receiveShop` (không gọi lại listener, không hiện thông báo).
- Gọi Supabase: `src/infrastructure/supabase/`. Hàng chờ lưu ở `localStorage` khoá `so-doanh-thu:sync:v1`.
- Bật hay tắt đồng bộ: `src/composition/sync.ts` — thiếu `VITE_SUPABASE_URL` thì `sync` là `null`.

## Ca phải có test

- Hai máy offline cùng thêm dòng → sau đồng bộ cả hai máy có đủ cả hai dòng.
- Máy A xoá, máy B chưa biết và đẩy lại bản cũ → dòng vẫn ở trạng thái đã xoá.
- Máy A và B cùng sửa một dòng → cả hai máy cuối cùng thấy cùng một bản.
- Đẩy lỗi giữa chừng rồi đẩy lại → không nhân đôi, không mất.
- Tắt app khi hàng chờ còn dòng → mở lại vẫn đẩy tiếp.
- Đăng nhập lần đầu khi máy có sổ và tài khoản cũng có sổ → gộp đủ, không ghi đè.
- Chưa đăng nhập → không có lời gọi mạng nào.

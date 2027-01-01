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
3. **Gộp theo từng dòng, theo `id`.** Hai máy cùng sửa một dòng: bản có `updated_at` của server mới hơn thắng.
   Hai máy thêm hai dòng khác nhau: giữ cả hai.
4. **Xoá là đặt `deleted_at`.** Dòng đã xoá ở máy này không được sống lại từ máy kia. Màn hình lọc bỏ dòng
   có `deleted_at`; xuất Excel, in sổ, tính thuế cũng vậy.
5. **Kéo theo mốc.** Mỗi máy nhớ `updated_at` lớn nhất đã nhận và chỉ kéo dòng mới hơn mốc đó.
   Mốc chỉ tiến sau khi dòng đã ghi xong vào localStorage.
6. **Đẩy lại được nhiều lần.** Đẩy là `upsert` theo `id`; gửi trùng không tạo dòng mới.
7. **Lần đăng nhập đầu trên máy đã có sổ**: hỏi "Đưa sổ trên máy này lên tài khoản?". Đồng ý thì gộp
   (luật 3), không ghi đè bên nào. Không đồng ý thì giữ nguyên sổ trên máy và không đăng nhập.
8. **Đổi tài khoản trên cùng máy**: sổ của tài khoản trước không được lẫn sang tài khoản sau.
9. **Cài đặt của tiệm** (tên, chủ hộ, mã số thuế, địa chỉ, mức thuế, `taxSteps`, `notebookTotals`, `daysOff`)
   đồng bộ; `fontScale`, `typingUnit`, `lastBackup` ở lại từng máy.

## Khi nào chạy

Mở app, quay lại tab, có mạng lại, và sau mỗi lần ghi (gom lại vài giây). Không cần realtime.

## Đặt code ở đâu

- Luật gộp thuần (hai danh sách vào, một danh sách ra): `src/domain/`, không import gì ngoài domain, test ở đó.
- Hàng chờ, mốc, lịch chạy: `src/application/`, nói chuyện qua cổng mới trong `ports.ts`.
- Gọi Supabase: `src/infrastructure/supabase/`.
- Chọn có bật đồng bộ hay không: `src/composition/store.ts`.

## Ca phải có test

- Hai máy offline cùng thêm dòng → sau đồng bộ cả hai máy có đủ cả hai dòng.
- Máy A xoá, máy B chưa biết và đẩy lại bản cũ → dòng vẫn ở trạng thái đã xoá.
- Máy A và B cùng sửa một dòng → cả hai máy cuối cùng thấy cùng một bản.
- Đẩy lỗi giữa chừng rồi đẩy lại → không nhân đôi, không mất.
- Tắt app khi hàng chờ còn dòng → mở lại vẫn đẩy tiếp.
- Đăng nhập lần đầu khi máy có sổ và tài khoản cũng có sổ → gộp đủ, không ghi đè.
- Chưa đăng nhập → không có lời gọi mạng nào.

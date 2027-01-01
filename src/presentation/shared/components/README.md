# Component nền

Khối giao diện dùng chung cho app cửa hàng và trang quản trị. Không biết nghiệp vụ, không gọi `composition/`, không
có chữ bên trong: chữ truyền vào qua props hoặc slot. Lấy từ `index.ts`:

```ts
import { BaseButton, BaseCard } from '../shared/components'
```

| Component | Dùng khi | Props chính (slot) |
|---|---|---|
| `BaseButton` | Mọi nút, và đường dẫn trông như nút | `variant` primary, secondary, soft, accent, danger, danger-soft, text; `size` sm, md, lg; `type`; `busy`; `disabled`; `block`; `href` (slot `icon`, mặc định) |
| `BaseField` | Nhãn, ô nhập, gợi ý, lỗi | `label`, `id`, `hint`, `error`, `group` (slot mặc định nhận `control`, slot `label`) |
| `TextInput` | Ô gõ chữ một dòng | `v-model`, `type`; thuộc tính khác của `<input>` chuyển thẳng xuống; gọi được `focus()` |
| `SelectInput` | Chọn một trong nhiều, khi quá ba thứ | `v-model`, `options` (`value`, `label`); thuộc tính khác chuyển xuống `<select>` |
| `BaseCheckbox` | Một ô đánh dấu kèm chữ | `v-model`, `label`; thuộc tính khác chuyển xuống `<input>` |
| `BaseCard` | Một khối nội dung | `title`, `tone` plain, reminder, warning; `as` section, form, div; `headingLevel` (slot `icon`, `actions`, mặc định) |
| `NoticeBar` | Dòng báo nằm trong trang | `tone` info, ok, warning, error; `title`; `live`; `closeLabel` để có nút đóng, phát `close` (slot `icon`, mặc định, `actions`) |
| `SegmentedControl` | Chọn một trong 2–3 | `v-model`, `options` (`value`, `label`, `icon`, `tone`), `label` |
| `PeriodSwitcher` | Chuyển tháng, chuyển năm | `label` (dài quá thì xuống dòng), `prevLabel`, `nextLabel`, `prevDisabled`, `nextDisabled`; phát `prev`, `next` |
| `DisclosureBox` | Phần ít dùng, gập sau tiêu đề | `title`, `hint` là dòng phụ dưới tên (slot `icon`, mặc định); thêm `open` để mở sẵn, nghe `toggle` để biết đóng mở; lồng vào nhau được |
| `StatRow` | Nhãn bên trái, số bên phải | `label`, `value`, `tone` plain, primary, info; `large` (slot `icon`, `label`). Nhiều dòng thì khung ngoài đặt `gap` từ `--space-3` |
| `StatusBadge` | Nhãn trạng thái ngắn | `tone` plain, ok, info, warning; `nowrap` để không xuống dòng (slot `icon`, mặc định) |
| `PageHeader` | Tiêu đề màn | `title`, `subtitle`, `tone` plain, bar; `titleUnseen` khi thanh đã có chữ khác nói thay (slot `image`, mặc định ở bên phải) |
| `EmptyState` | Chưa có gì để hiện | `text`, `image` (slot mặc định cho nút) |
| `BaseSheet` | Hộp mở lên trên trang | `open`, `title`, `closeLabel`; phát `close`, cha quyết định có đóng hay không (slot mặc định) |
| `AskDialog` | Hỏi lại trước khi làm | `question` (`title`, `text`, `yes`, `danger`), `noLabel`; phát `answer` |
| `ToastBar` | Lời báo ngắn nổi trên trang | `message`, `undoLabel`; phát `undo` |

## Cách nối ô nhập với nhãn

```vue
<BaseField v-slot="{ control }" label="…" :error="problem">
  <TextInput v-model="phone" v-bind="control" type="tel" maxlength="20" />
</BaseField>
```

`control` mang `id`, `aria-describedby` và `aria-invalid`. Nhiều nút chung một nhãn thì dùng `group`, không cần `control`.

## Khi sửa hoặc thêm

- Màu, cỡ chữ, khoảng cách lấy từ `styles/tokens.css`. Giá trị dự phòng viết kèm phải giống hệt ở đó (`tokens.spec.ts`
  kiểm).
- Lớp CSS ngoài cùng của component mới mang tiền tố `base-`, để dễ tìm và không trùng lớp của màn.
- Sự kiện gốc (`click`, `submit`) và thuộc tính như `aria-pressed`, `class="grow"` đặt thẳng lên component.

# Component nền

Khối giao diện dùng chung cho app cửa hàng và trang quản trị. Không biết nghiệp vụ, không gọi `composition/`, không
có chữ bên trong: chữ truyền vào qua props hoặc slot. Lấy từ `index.ts`:

```ts
import { BaseButton, BaseCard } from '../shared/components'
```

| Component          | Dùng khi                             | Props chính (slot)                                                                                                                                            |
| ------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BaseButton`       | Mọi nút, và đường dẫn trông như nút  | `variant` primary, secondary, soft, accent, danger, danger-soft, text; `size` sm, md, lg; `type`; `busy`; `disabled`; `block`; `href` (slot `icon`, mặc định) |
| `ActionRow` | Hàng nút cuối form hoặc cuối câu hỏi | (slot mặc định) viết nút chính sau cùng: đủ chỗ thì nó đứng bên phải, không đủ thì các nút xếp dọc và nó lên trên; `mainLast` cho nút đỏ: xếp dọc thì nó đứng dưới |
| `BaseField`        | Nhãn, ô nhập, gợi ý, lỗi             | `label`, `id`, `hint`, `error`, `group` (slot mặc định nhận `control`, slot `label`)                                                                          |
| `TextInput`        | Ô gõ chữ một dòng                    | `v-model`, `type`; thuộc tính khác của `<input>` chuyển thẳng xuống; gọi được `focus()`                                                                       |
| `LongTextInput` | Ô gõ một dòng chữ dài: tên, địa chỉ, ghi chú | như `TextInput`; ô tự cao theo chữ. Dữ liệu vẫn là một dòng: Enter gửi form, xuống dòng dán vào thành dấu cách |
| `SelectInput`      | Chọn một trong nhiều, khi quá ba thứ | `v-model`, `options` (`value`, `label`); thuộc tính khác chuyển xuống `<select>`                                                                              |
| `BaseCheckbox`     | Một ô đánh dấu kèm chữ               | `v-model`, `label`; thuộc tính khác chuyển xuống `<input>`                                                                                                    |
| `BaseCard`         | Một khối nội dung                    | `title`, `tone` plain, reminder, warning; `as` section, form, div; `headingLevel` (slot `icon`, `actions`, mặc định)                                          |
| `NoticeBar`        | Dòng báo nằm trong trang             | `tone` info, ok, warning, error; `title`; `live`; `closeLabel` để có nút đóng, phát `close`; `inline` để nút đứng cạnh chữ (slot `icon`, mặc định, `actions`)                                |
| `SegmentedControl` | Chọn một trong 2–3                   | `v-model`, `options` (`value`, `label`, `icon`, `tone`), `label`. Chữ tự nhỏ lại cho vừa một dòng                                                                                              |
| `PeriodSwitcher`   | Chuyển tháng, chuyển năm             | `label` (dài quá thì xuống dòng), `prevLabel`, `nextLabel`, `prevDisabled`, `nextDisabled`; phát `prev`, `next`                                               |
| `DisclosureBox`    | Phần ít dùng, gập sau tiêu đề        | `title`, `hint` là dòng phụ dưới tên; phần trong ngoặc ở cuối tên không bị ngắt khi còn đủ chỗ (slot `icon`, mặc định); thêm `open` để mở sẵn, nghe `toggle` để biết đóng mở; lồng vào nhau được                        |
| `ListGroup` | Vài `DisclosureBox` liền nhau thành một danh sách | (slot mặc định) chung một khung, ngăn nhau bằng đường kẻ |
| `MoneyText` | Câu có số tiền bên trong | `text`; số tiền và chữ "đ" không bị tách ra hai dòng |
| `BigMoney` | Con số chính của một thẻ | `text`; luôn một dòng, nhiều chữ số thì nhỏ lại. Có gì đứng cạnh thì thẻ đặt `--money-room` nhỏ đi |
| `StatRow`          | Nhãn bên trái, số bên phải; nhãn xuống dòng, số thì không           | `label`, `value`, `tone` plain, primary, info; `large` (slot `icon`, `label`). Nhiều dòng thì khung ngoài đặt `gap` từ `--space-3`                            |
| `StatusBadge`      | Nhãn trạng thái ngắn                 | `tone` plain, ok, info, warning; `nowrap` để không xuống dòng (slot `icon`, mặc định)                                                                         |
| `PageHeader`       | Tiêu đề màn                          | `title`, `subtitle`, `tone` plain, bar; `titleUnseen` khi thanh đã có chữ khác nói thay; `plainTitle` khi chữ trên thanh không phải tên màn (không là `h1`); `large` là tiêu đề lớn nằm trong trang, cuộn là đi (slot `image`, mặc định ở bên phải)                                   |
| `EmptyState`       | Chưa có gì để hiện                   | `text`, `image` (slot mặc định cho nút)                                                                                                                       |
| `BaseSheet`        | Hộp mở lên trên trang                | `open`, `title`, `closeLabel`, `motion` slide, pop; `withClose` false khi bên trong đã có nút cùng nghĩa (Esc vẫn đóng); phát `close`, cha quyết định có đóng hay không (slot mặc định; slot `footer` luôn dính đáy hộp)                                                                 |
| `AskDialog`        | Hỏi lại trước khi làm                | `question` (`title`, `text`, `yes`, `danger`), `noLabel`; phát `answer`                                                                                       |
| `ToastBar`         | Lời báo ngắn nổi trên trang          | `message`, `undoLabel`, `closeLabel`; phát `undo`, `close`. Lỗi hiện ở đầu màn, còn lại hiện trên thanh tab                                                                                                                           |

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
- Chuyển động lấy từ token `--dur-*`, `--ease-*`, `--shift-*`; thứ bấm được mang lớp `pressable` (`styles/base.css`).
- Không lồng thêm `display: grid` hay `container-type` khi `flex` làm được: mỗi lớp lưới lồng nhau làm Safari tính
  bố cục chậm gấp bội.
- Sự kiện gốc (`click`, `submit`) và thuộc tính như `aria-pressed`, `class="grow"` đặt thẳng lên component.

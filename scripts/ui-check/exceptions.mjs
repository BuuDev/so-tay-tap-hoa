// What breaks a rule and is accepted, each with its reason. Anything new belongs here only once a person agreed to it.
// `inClass` is a class of the element or of something around it, `text` is what the element says.
import { SHOP_NAME } from './book.mjs'

export const EXCEPTIONS = [
  {
    rule: 'b',
    inClass: 'topbar',
    text: SHOP_NAME,
    why: 'Tên cửa hàng, không phải số tiền ("quận 6" có chữ số). Thanh trên chỉ có một dòng nên tên dài kết bằng "…".',
  },
]

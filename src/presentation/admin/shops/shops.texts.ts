import { deleteConfirmation } from '../../../domain/account/account'
import type { ShopSortKey, SortDirection } from '../../../domain/account/shopList'
import type { ShopSummary } from '../../../domain/account/shops'
import { displayDateTime } from '../../../domain/shared/dates'
import { formatNumber } from '../../../domain/shared/money'

export const SHOPS_TEXTS = {
  refresh: 'Làm mới',
  incomplete: 'Danh sách chưa tải đủ, còn thiếu một số cửa hàng. Hãy bấm "Làm mới".',
  statsFailed: 'Chưa tải được tên cửa hàng, số khoản và lần lưu trữ gần nhất. Các việc khác vẫn làm được.',
  none: 'Chưa có cửa hàng nào.',
  noMatch: 'Không có cửa hàng nào khớp.',
  search: 'Tìm theo số điện thoại hoặc tên cửa hàng',
  onlyLocked: 'Chỉ hiện tài khoản đang khoá',
  inUse: 'Đang dùng',
  locked: 'Đang khoá',
  mismatch: 'Không khớp số điện thoại',
  mismatchHint:
    'Tài khoản này không đăng nhập được bằng số điện thoại bên trên. Hãy bấm "Đổi số điện thoại" rồi gõ lại đúng số của cửa hàng.',
  nearlyFull: 'Gần đầy',
  unknown: 'Chưa rõ',
  unnamed: 'Chưa đặt tên',
} as const

export const CREATE_TEXTS = {
  title: 'Tạo tài khoản cho cửa hàng',
  phone: 'Số điện thoại',
  phoneExample: '0912 345 678',
  password: 'Mật khẩu ban đầu',
  suggest: 'Tạo mật khẩu ngẫu nhiên',
  confirm: 'Tạo tài khoản',
} as const

/** What can be done to one shop, behind one button in its row. */
export const ACTION_TEXTS = {
  open: 'Thao tác',
  reset: 'Đặt lại mật khẩu',
  changePhone: 'Đổi số điện thoại',
  lock: 'Khoá',
  unlock: 'Mở khoá',
  delete: 'Xoá tài khoản',
} as const

export const TASK_TEXTS = {
  lockTitle: 'Khoá tài khoản này?',
  lockNote:
    'Tài khoản này sẽ không đăng nhập và không lưu trữ thêm được nữa, cho tới khi mở khoá. Sổ đã lưu trữ vẫn còn nguyên.',
  resetTitle: 'Đặt lại mật khẩu',
  resetNote: 'Mật khẩu cũ của tài khoản này sẽ không dùng được nữa.',
  resetPassword: 'Mật khẩu mới',
  resetAnother: 'Tạo mật khẩu khác',
  resetConfirm: 'Đặt lại',
  phoneTitle: 'Đổi số điện thoại',
  phoneNote:
    'Từ nay cửa hàng đăng nhập bằng số mới. Mật khẩu và sổ giữ nguyên. Máy đang đăng nhập vẫn vào được; nên đặt lại mật khẩu ngay sau đó.',
  phoneNew: 'Số điện thoại mới',
  phoneConfirm: 'Đổi số',
  phoneLater: 'Để sau',
  deleteTitle: 'Xoá hẳn tài khoản này?',
  deleteNote: 'Sổ trên tài khoản sẽ mất hẳn, không lấy lại được. Máy của cửa hàng vẫn còn bản sổ trên máy đó.',
  deleteConfirm: 'Xoá hẳn',
  deleteWrongCode: 'Chưa gõ đúng 8 ký tự của mã tài khoản này.',
} as const

export const HANDOUT_TEXTS = {
  created: 'Đã tạo tài khoản',
  reset: 'Đã đặt lại mật khẩu',
  phone: 'Số điện thoại:',
  password: 'Mật khẩu:',
  note: 'Hãy sao chép để đưa cho chủ cửa hàng. Mật khẩu chỉ hiện lần này, đóng khung này là không xem lại được.',
  copy: 'Sao chép',
  copied: 'Đã sao chép',
  copyFailed: 'Không sao chép được. Hãy bôi đen rồi sao chép.',
  done: 'Xong',
} as const

export const COLUMN_TEXTS = {
  phone: 'Số điện thoại',
  shopName: 'Tên cửa hàng',
  status: 'Trạng thái',
  createdAt: 'Ngày tạo',
  lastSignInAt: 'Đăng nhập gần nhất',
  lastSyncedAt: 'Lưu trữ gần nhất',
  entryCount: 'Số khoản',
  room: 'Dung lượng đã dùng',
  actions: ACTION_TEXTS.open,
} as const

const UP_DOWN: Record<SortDirection, string> = { asc: 'Tăng dần', desc: 'Giảm dần' }
const BY_DATE: Record<SortDirection, string> = { asc: 'Cũ nhất trước', desc: 'Mới nhất trước' }
export const DIRECTION_TEXTS: Record<ShopSortKey, Record<SortDirection, string>> = {
  phone: UP_DOWN,
  shopName: UP_DOWN,
  entryCount: UP_DOWN,
  createdAt: BY_DATE,
  lastSignInAt: BY_DATE,
  lastSyncedAt: BY_DATE,
}

const megabytes = (bytes: number) => (bytes / 1024 / 1024).toLocaleString('vi-VN', { maximumFractionDigits: 1 })

export const listTitle = (total: number): string => `Các cửa hàng (${total})`
export const SORT_TEXTS = { label: 'Sắp xếp theo', none: 'Thứ tự ban đầu' } as const
export const sortBy = (column: string): string => `${SORT_TEXTS.label} ${column}`
/** `direction` is the one in use; pressing turns it round. */
export const turnSort = (direction: string): string => `Đổi chiều sắp xếp, đang là ${direction}`
export const shownOf = (shown: number, total: number): string =>
  `Đang hiện ${formatNumber(shown)} / ${formatNumber(total)} cửa hàng`
export const linesUsed = (used: number, limit: number): string => `${formatNumber(used)} / ${formatNumber(limit)} dòng`
export const notesUsed = (used: number, limit: number): string => `Ghi chú: ${megabytes(used)} / ${megabytes(limit)} MB`
export const sharedRoomUsed = (used: number, limit: number): string =>
  `Dung lượng chung: ${megabytes(used)} / ${megabytes(limit)} MB`

export const moment = (at: string | null): string => (at ? displayDateTime(at) : 'Chưa lần nào')

/** What to call a shop: its number, never the name alone, which the shop picks for itself. */
export const numberOf = (shop: ShopSummary): string =>
  shop.phone || `Không có số điện thoại (mã ${deleteConfirmation(shop)})`
const inSentence = (shop: ShopSummary): string => numberOf(shop).replace(/^K/, 'k')

export const identityLabel = (shop: ShopSummary): string => (shop.phone ? 'Số điện thoại:' : 'Tài khoản:')
export const identityOf = inSentence
/** Every row has this button, so read out it says whose it is. */
export const actionsFor = (shop: ShopSummary): string => `Thao tác với tài khoản ${inSentence(shop)}`
export const ownName = (shop: ShopSummary): string => `Tên do cửa hàng tự đặt: ${shop.shopName}`

export const lockedText = (shop: ShopSummary): string => `Đã khoá tài khoản ${inSentence(shop)}.`
export const unlockedText = (shop: ShopSummary): string => `Đã mở khoá tài khoản ${inSentence(shop)}.`
export const deletedText = (shop: ShopSummary): string => `Đã xoá tài khoản ${inSentence(shop)}.`
export const phoneChangedText = (phone: string): string => `Đã đổi sang số ${phone}. Nên đặt lại mật khẩu ngay.`
export const doneButOldList = (why: string): string => `Đã làm xong, nhưng chưa tải lại được danh sách. ${why}`

export const confirmLabel = (shop: ShopSummary): string =>
  shop.phone
    ? `Gõ lại số điện thoại ${shop.phone} để xác nhận`
    : `Gõ lại 8 ký tự ${deleteConfirmation(shop)} để xác nhận`

/** What the shop's owner is sent. `phone` is '' for an account that has none. */
export const handoutText = (phone: string, password: string): string =>
  [...(phone ? [`${HANDOUT_TEXTS.phone} ${phone}`] : []), `${HANDOUT_TEXTS.password} ${password}`].join('\n')

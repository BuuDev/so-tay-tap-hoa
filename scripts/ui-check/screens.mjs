// What is looked at: the phones, the sizes of type, and how each screen is reached.

export const SCALES = { normal: 'Vừa', large: 'To', xlarge: 'Rất to' }

export const PHONES = [
  { width: 360, height: 740 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 414, height: 896 },
  { width: 430, height: 932 },
]
/** Too small to be promised more than a page that does not slide sideways. */
export const SMALLEST = { width: 320, height: 568, sidewaysOnly: true }

const button = (page, name) => page.getByRole('button', { name, exact: true })
const openTab = (page, name) => page.locator('nav.tabbar button', { hasText: name }).tap()
const unfoldAll = (page) =>
  page.evaluate(() => {
    for (const fold of document.querySelectorAll('main details')) fold.open = true
  })

async function openNotebook(page) {
  await openTab(page, 'Tháng')
  await button(page, 'Chép sổ tay').tap()
  // The box in use is the one that also offers "+".
  await page.locator('#nb-cash-1').tap()
}

export const SCREENS = [
  { id: 'hom-nay', name: 'Hôm nay', open: async () => {} },
  { id: 'thang', name: 'Tháng (lịch)', open: (page) => openTab(page, 'Tháng') },
  { id: 'chep-nghin', name: 'Chép sổ tay, gõ nghìn', open: openNotebook },
  { id: 'chep-du', name: 'Chép sổ tay, gõ đủ', unit: 1, open: openNotebook },
  { id: 'nam', name: 'Năm', open: (page) => openTab(page, 'Năm') },
  {
    id: 'ke-khai',
    name: 'Kê khai, mở từng ô',
    async open(page) {
      await openTab(page, 'Kê khai')
      await page.locator('summary', { hasText: 'Từng ô của tờ khai' }).waitFor()
      await unfoldAll(page)
    },
  },
  {
    id: 'cai-dat',
    name: 'Cài đặt, mở hết',
    async open(page) {
      await openTab(page, 'Cài đặt')
      await unfoldAll(page)
    },
  },
  {
    id: 'dang-nhap',
    name: 'Đăng nhập',
    async open(page) {
      await openTab(page, 'Cài đặt')
      await page
        .locator('#account-part')
        .getByRole('button', { name: /Đăng nhập/ })
        .first()
        .tap()
      await page.locator('#account-phone').waitFor()
    },
  },
]

/** The button a screen is for has to be whole in view as the screen opens, notch and home bar included. */
export const MAIN_BUTTONS = {
  phone: { width: 375, height: 812 },
  scale: 'large',
  safeArea: { top: 47, bottom: 34 },
  cases: [
    { id: 'ghi-so-trong', name: 'Ghi vào sổ', note: 'sổ trống', empty: true, open: async () => {} },
    { id: 'ghi-so-co-khoan', name: 'Ghi vào sổ', note: 'sổ có khoản', open: async () => {} },
    { id: 'sua-dau', name: 'Lưu thay đổi', note: 'sửa khoản đầu', open: (page) => button(page, 'Sửa').first().tap() },
    { id: 'sua-cuoi', name: 'Lưu thay đổi', note: 'sửa khoản cuối', open: (page) => button(page, 'Sửa').last().tap() },
  ],
}

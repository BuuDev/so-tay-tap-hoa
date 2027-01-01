import type { MainView } from '../../composition/shop'

export const APP = {
  name: 'Sổ doanh thu',
  tabs: 'Các màn chính',
  newVersion: 'Ứng dụng có bản mới. Những gì đã ghi vẫn còn nguyên.',
  useNewVersion: 'Dùng bản mới',
  back: 'Quay lại',
}

/** `label` stands on the tab, `title` in the bar at the top. */
export const SCREENS: Record<MainView, { label: string; title: string }> = {
  today: { label: 'Hôm nay', title: 'Ghi tiền bán hàng' },
  month: { label: 'Tháng', title: 'Xem theo tháng' },
  year: { label: 'Năm', title: 'Tổng kết năm' },
  tax: { label: 'Kê khai', title: 'Kê khai thuế' },
  settings: { label: 'Cài đặt', title: 'Cài đặt' },
}

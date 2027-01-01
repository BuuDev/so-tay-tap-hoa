import { createSync, type Sync } from '../application/sync'
import { localSyncState } from '../infrastructure/localStorage/bookStorage'
import { connectSupabase } from '../infrastructure/supabase'
import { ask, entries, onBookChanged, onShopChanged, receiveEntries, receiveShop, settings } from './store'

export { AuthError } from '../application/ports'
export type { EnterResult, SyncStatus } from '../application/sync'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

function start(): Sync {
  const sync = createSync({
    book: { entries, settings, onBookChanged, onShopChanged, receiveEntries, receiveShop },
    ...connectSupabase(url!, anonKey!),
    state: localSyncState,
    confirm: (question, account, previous) =>
      question === 'join'
        ? ask({
            title: 'Đưa sổ trên máy này lên tài khoản?',
            text: `Máy này đang có ${entries.value.length} khoản. Các khoản này sẽ được thêm vào sổ của số điện thoại ${account.phone} và không tách ra lại được. Nếu máy khác đã ghi cùng những khoản này thì sẽ bị tính hai lần.`,
            yes: 'Thêm vào tài khoản',
          })
        : ask({
            title: 'Đổi sang sổ của số điện thoại khác?',
            text: `Máy này đang giữ sổ của số điện thoại ${previous?.phone || 'khác'}. Đổi xong, máy chỉ hiện sổ của số ${account.phone}. Muốn xem lại sổ cũ phải đăng nhập lại số ${previous?.phone || 'cũ'} và nhớ mật khẩu.`,
            yes: 'Đổi sổ',
            danger: true,
          }),
  })
  // Opening the app, coming back to it, and the network returning are the moments to catch up.
  window.addEventListener('online', () => void sync.run())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void sync.run()
  })
  void sync.run()
  return sync
}

/** Null when the app was built without an account service: the book then lives on this device only. */
export const sync: Sync | null = url && anonKey ? start() : null

import { accountQuestion } from '../application/account/accountQuestion'
import { createSync, type Sync } from '../application/account/sync'
import { BrowserReturnSignal } from '../infrastructure/browser/returnSignal'
import { LocalSyncStateRepository } from '../infrastructure/localStorage/syncStateStorage'
import { connectSupabase } from '../infrastructure/supabase'
import { ask, entries, onBookChanged, onShopChanged, receiveEntries, receiveShop, settings } from './shop'

// Kept apart from shop.ts on purpose: importing this talks to the account service at once. Whoever only needs the
// book, such as the tests of a screen, imports shop.ts and never opens a connection.

export { AuthError } from '../application/ports'
export type { EnterResult, SyncStatus } from '../application/account/sync'
export type { Account } from '../application/ports'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

function start(url: string, anonKey: string): Sync {
  const sync = createSync({
    book: { entries, settings, onBookChanged, onShopChanged, receiveEntries, receiveShop },
    ...connectSupabase(url, anonKey),
    state: new LocalSyncStateRepository(),
    confirm: (question, account, previous) => ask(accountQuestion(question, account, previous, entries.value.length)),
  })
  // Opening the app, coming back to it, and the network returning are the moments to catch up.
  new BrowserReturnSignal().onReturn(() => void sync.run())
  void sync.run()
  return sync
}

/** Null when the app was built without an account service: the book then lives on this device only. */
export const sync: Sync | null = url && anonKey ? start(url, anonKey) : null

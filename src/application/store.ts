import { reactive, ref } from 'vue'
import { addDays, mergeEntries, parseBackup, setDayOff, todayLocal, type Entry, type PaymentMethod } from '../domain/revenue'
import { normalizeSettings, sharedSettingsDiffer, type Settings, type SharedSettings } from '../domain/settings/settings'
import type { EntryRepository, SettingsRepository } from './ports'

export type ViewName = 'today' | 'month' | 'year' | 'tax' | 'settings'

export interface Toast {
  kind: 'ok' | 'error'
  text: string
  undo?: () => void
}

export interface Question {
  title: string
  text: string
  yes: string
  /** The button that declines; "Không" when left out. */
  no?: string
  danger?: boolean
}

/** What is typed in the form for a new entry and not written to the book yet. */
export interface EntryDraft {
  amount: number
  method: PaymentMethod
  note: string
}

export interface StorePorts {
  entries: EntryRepository
  settings: SettingsRepository
}

/**
 * The state of the app and everything a person can do to the book. It reads and writes through
 * `ports`, and knows nothing about where the book is actually kept.
 */
export function createStore(ports: StorePorts) {
  const entries = ref<Entry[]>(ports.entries.load())
  const settings = reactive<Settings>(ports.settings.load())
  const view = ref<ViewName>('today')
  const toast = ref<Toast | null>(null)

  /** Today on the device's calendar. Refreshed when the app comes back to the front, so it survives midnight. */
  const today = ref(todayLocal())
  const viewMonth = ref(today.value.slice(0, 7))
  const viewYear = ref(Number(today.value.slice(0, 4)))

  // ----- Whoever keeps the book in step with an account listens here; nobody listens when there is no account -----

  type BookListener = (before: Entry[], after: Entry[]) => void
  const bookListeners: BookListener[] = []
  const shopListeners: (() => void)[] = []

  /** Calls `listener` after every change a person makes to the book on this device. */
  function onBookChanged(listener: BookListener): void {
    bookListeners.push(listener)
  }

  /** Calls `listener` after a person changes the shop's details, tax rates, closed days or notebook totals. */
  function onShopChanged(listener: () => void): void {
    shopListeners.push(listener)
  }

  /** Puts in the book as the account has it. Not a person's change: nobody is told, listeners are not called. */
  function receiveEntries(next: Entry[]): boolean {
    try {
      ports.entries.save(next)
    } catch (error) {
      console.error(error)
      return false
    }
    entries.value = next
    return true
  }

  /** Puts in the shop's details as the account has them. Listeners are not called. */
  function receiveShop(shop: SharedSettings): boolean {
    const before = { ...settings }
    Object.assign(settings, shop)
    try {
      ports.settings.save(settings)
    } catch (error) {
      console.error(error)
      Object.assign(settings, before)
      return false
    }
    return true
  }

  /** When a new month or year has begun, screens showing the one that was current move on with it. */
  function refreshToday(): void {
    const before = today.value
    today.value = todayLocal()
    if (viewMonth.value === before.slice(0, 7)) viewMonth.value = today.value.slice(0, 7)
    if (viewYear.value === Number(before.slice(0, 4))) viewYear.value = Number(today.value.slice(0, 4))
    if (today.value > before) moveDraftOn(today.value === addDays(before, 1))
  }

  /** Keeps unsaved typing on the day it was meant for, or drops it once the form can no longer offer that day. */
  function moveDraftOn(byOneDay: boolean): void {
    if (todayDraft.amount === 0 && todayDraft.note === '') return
    if (byOneDay && todayDraft.day === 'today') todayDraft.day = 'yesterday'
    else Object.assign(todayDraft, { day: 'today', amount: 0, method: 'cash', note: '' })
  }

  let toastTimer: ReturnType<typeof setTimeout> | undefined

  function notify(kind: Toast['kind'], text: string, undo?: () => void): void {
    clearTimeout(toastTimer)
    toast.value = { kind, text, undo }
    toastTimer = setTimeout(() => (toast.value = null), undo ? 8000 : 5000)
  }

  function dismissToast(): void {
    clearTimeout(toastTimer)
    toast.value = null
  }

  const SAVE_FAILED = 'Không lưu được. Bộ nhớ của máy đã đầy hoặc trình duyệt đang chặn việc lưu.'

  /**
   * Every change to the book goes through here, so a failed save is reported instead of lost quietly.
   * With `undoable`, the message offers to put the book back as it was.
   */
  function commitEntries(next: Entry[], okText: string, undoable = false): boolean {
    const previous = entries.value
    try {
      ports.entries.save(next)
    } catch (error) {
      console.error(error)
      notify('error', SAVE_FAILED)
      return false
    }
    entries.value = next
    for (const listener of bookListeners) listener(previous, next)
    notify('ok', okText, undoable ? () => commitEntries(previous, 'Đã lấy lại như cũ.') : undefined)
    return true
  }

  /** Saves a change made while typing a whole table in: no message each time, only when the save fails. */
  function commitQuietly(next: Entry[]): boolean {
    const previous = entries.value
    try {
      ports.entries.save(next)
    } catch (error) {
      console.error(error)
      notify('error', SAVE_FAILED)
      return false
    }
    entries.value = next
    for (const listener of bookListeners) listener(previous, next)
    return true
  }

  /** Marks a day as closed (nothing sold) or takes the mark away. */
  function markDayOff(date: string, off: boolean): boolean {
    if (settings.daysOff.includes(date) === off) return true
    return updateSettings({ daysOff: setDayOff(settings.daysOff, date, off) })
  }

  /** Changes settings and saves them. Returns false (and reports) when the save fails. */
  function updateSettings(patch: Partial<Settings>, okText?: string): boolean {
    const before = { ...settings }
    Object.assign(settings, patch)
    try {
      ports.settings.save(settings)
    } catch (error) {
      console.error(error)
      Object.assign(settings, before)
      notify('error', SAVE_FAILED)
      return false
    }
    if (sharedSettingsDiffer(before, settings)) for (const listener of shopListeners) listener()
    if (okText) notify('ok', okText)
    return true
  }

  /** The whole book as a backup file: every entry plus the shop's details. */
  function backupJson(): string {
    const { shopName, ownerName, taxCode, address } = settings
    return JSON.stringify(
      {
        app: 'so-doanh-thu',
        exportedAt: new Date().toISOString(),
        shop: { shopName, ownerName, taxCode, address },
        daysOff: settings.daysOff,
        notebookTotals: settings.notebookTotals,
        entries: entries.value,
      },
      null,
      2,
    )
  }

  /**
   * Adds a backup file to the book. The shop's details come along only where this device has none yet.
   * Returns how many entries the file held; throws when the file is not a backup.
   */
  function restoreBackup(json: string): number {
    const incoming = parseBackup(json)
    const data: unknown = JSON.parse(json)
    const shop = Array.isArray(data) ? null : (data as { shop?: unknown } | null)?.shop
    if (!commitEntries(mergeEntries(entries.value, incoming), `Đã nhận ${incoming.length} khoản từ tệp.`)) {
      throw new Error('Không lưu được dữ liệu vào máy này.')
    }
    // Closed days and notebook totals travel with the book: closed days are added, totals fill the gaps.
    if (!Array.isArray(data) && typeof data === 'object' && data !== null) {
      const theirs = normalizeSettings(data)
      const daysOff = [...new Set([...settings.daysOff, ...theirs.daysOff])].sort()
      const notebookTotals = { ...theirs.notebookTotals, ...settings.notebookTotals }
      if (theirs.daysOff.length > 0 || Object.keys(theirs.notebookTotals).length > 0) {
        updateSettings({ daysOff, notebookTotals })
      }
    }
    if (shop) {
      const theirs = normalizeSettings(shop)
      const patch: Partial<Settings> = {}
      for (const key of ['shopName', 'ownerName', 'taxCode', 'address'] as const) {
        if (settings[key] === '' && theirs[key] !== '') patch[key] = theirs[key]
      }
      if (Object.keys(patch).length > 0) updateSettings(patch)
    }
    return incoming.length
  }

  // ----- A yes/no question asked in a large dialog, in place of the browser's own small confirm box -----


  const question = ref<(Question & { answer: (yes: boolean) => void }) | null>(null)

  function ask(q: Question): Promise<boolean> {
    return new Promise((resolve) => {
      question.value = {
        ...q,
        answer: (yes) => {
          question.value = null
          resolve(yes)
        },
      }
    })
  }

  /** How the Month screen shows a month: the calendar, or the table for copying a paper notebook in. */
  const monthMode = ref<'calendar' | 'notebook'>('calendar')

  /** The Today screen's unsaved typing, kept while the person looks at another screen. Never stored. */
  const todayDraft = reactive<EntryDraft & { day: 'today' | 'yesterday' }>({
    day: 'today',
    amount: 0,
    method: 'cash',
    note: '',
  })

  return {
    entries,
    settings,
    view,
    toast,
    today,
    viewMonth,
    viewYear,
    refreshToday,
    notify,
    dismissToast,
    commitEntries,
    commitQuietly,
    markDayOff,
    updateSettings,
    backupJson,
    restoreBackup,
    question,
    ask,
    monthMode,
    todayDraft,
    onBookChanged,
    onShopChanged,
    receiveEntries,
    receiveShop,
  }
}

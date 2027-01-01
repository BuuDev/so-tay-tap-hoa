import { ExportBackup } from './backup/ExportBackup'
import { RestoreBackup } from './backup/RestoreBackup'
import type { Clock, EntryRepository, RandomSource, SettingsRepository } from './ports'
import { Book } from './revenue/Book'
import { MarkDayOff } from './revenue/MarkDayOff'
import { RecordEntry } from './revenue/RecordEntry'
import { RecordMonthTotal } from './revenue/RecordMonthTotal'
import { RemoveEntry } from './revenue/RemoveEntry'
import { RemoveMonthTotal } from './revenue/RemoveMonthTotal'
import { SaveNotebookTotal } from './revenue/SaveNotebookTotal'
import { TodayDraft } from './revenue/TodayDraft'
import { WriteNotebookCell } from './revenue/WriteNotebookCell'
import { Messages } from './settings/Messages'
import { Navigation } from './settings/Navigation'
import { ShopSettings } from './settings/ShopSettings'

export type { EntryDraft } from './revenue/TodayDraft'
export type { AppMessage, Question, Toast, UndoKind } from './settings/Messages'
export type { MainView, ViewName } from './settings/Navigation'

export interface StorePorts {
  entries: EntryRepository
  settings: SettingsRepository
  clock: Clock
  /** Needed to record new entries; whoever leaves it out cannot. */
  random?: RandomSource
}

const noRandom: RandomSource = {
  newId: () => {
    throw new Error('createStore was given no RandomSource')
  },
  below: () => {
    throw new Error('createStore was given no RandomSource')
  },
}

/**
 * The state of the app and everything a person can do to the book, put together for the screens. It
 * reads and writes through `ports`, and knows nothing about where the book is actually kept.
 */
export function createStore(ports: StorePorts) {
  const messages = new Messages()
  const book = new Book(ports.entries, messages)
  const settings = new ShopSettings(ports.settings, messages)
  const draft = new TodayDraft()
  const navigation = new Navigation(ports.clock, draft)
  const removeMonthTotal = new RemoveMonthTotal(book)
  const markDayOff = new MarkDayOff(settings)
  const recordEntry = new RecordEntry(book, markDayOff, ports.random ?? noRandom)
  const removeEntry = new RemoveEntry(book)
  const recordMonthTotal = new RecordMonthTotal(book)
  const writeNotebookCell = new WriteNotebookCell(book)
  const saveNotebookTotal = new SaveNotebookTotal(settings)
  const exportBackup = new ExportBackup(book, settings, ports.clock)
  const restoreBackup = new RestoreBackup(book, settings, messages)

  // Screens take these apart, so each function has to stay tied to its object.
  return {
    entries: book.entries,
    commitEntries: book.commit.bind(book),
    commitQuietly: book.commitQuietly.bind(book),
    recordEntry: recordEntry.execute.bind(recordEntry),
    removeEntry: removeEntry.execute.bind(removeEntry),
    writeNotebookCell: writeNotebookCell.execute.bind(writeNotebookCell),
    saveNotebookTotal: saveNotebookTotal.execute.bind(saveNotebookTotal),
    recordMonthTotal: recordMonthTotal.execute.bind(recordMonthTotal),
    removeMonthTotal: removeMonthTotal.execute.bind(removeMonthTotal),
    onBookChanged: book.onChanged.bind(book),
    receiveEntries: book.receive.bind(book),

    settings: settings.current,
    updateSettings: settings.update.bind(settings),
    onShopChanged: settings.onShopChanged.bind(settings),
    receiveShop: settings.receive.bind(settings),
    markDayOff: markDayOff.execute.bind(markDayOff),

    backupJson: exportBackup.execute.bind(exportBackup),
    restoreBackup: restoreBackup.execute.bind(restoreBackup),

    view: navigation.view,
    openSignIn: navigation.openSignIn.bind(navigation),
    leaveSignIn: navigation.leaveSignIn.bind(navigation),
    today: navigation.today,
    viewMonth: navigation.viewMonth,
    viewYear: navigation.viewYear,
    monthMode: navigation.monthMode,
    refreshToday: navigation.refreshToday.bind(navigation),
    todayDraft: draft.typed,

    toast: messages.toast,
    notify: messages.notify.bind(messages),
    dismissToast: messages.dismiss.bind(messages),
    question: messages.question,
    ask: messages.ask.bind(messages),
  }
}

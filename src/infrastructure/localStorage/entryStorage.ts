import type { EntryRepository } from '../../application/ports'
import { isEntry, type Entry } from '../../domain/revenue/entry'

const ENTRIES_KEY = 'so-doanh-thu:entries:v1'

/** The book kept in this browser: nothing leaves the device. */
export class LocalEntryRepository implements EntryRepository {
  load(): Entry[] {
    const raw = localStorage.getItem(ENTRIES_KEY)
    if (raw === null) return []
    try {
      const data: unknown = JSON.parse(raw)
      return Array.isArray(data) ? data.filter(isEntry) : []
    } catch (error) {
      console.error('Không đọc được dữ liệu đã lưu', error)
      return []
    }
  }

  /** Throws when the browser refuses the write (storage full, private mode). */
  save(entries: Entry[]): void {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
  }
}

const repository = new LocalEntryRepository()

export const loadEntries = (): Entry[] => repository.load()
export const saveEntries = (entries: Entry[]): void => repository.save(entries)

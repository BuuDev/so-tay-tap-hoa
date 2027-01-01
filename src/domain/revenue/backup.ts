import { isEntry, type Entry } from './entry'

/** Reads a backup file. Throws when the file is not a backup; skips nothing silently. */
export function parseBackup(json: string): Entry[] {
  const data: unknown = JSON.parse(json)
  const list = Array.isArray(data) ? data : (data as { entries?: unknown } | null)?.entries
  if (!Array.isArray(list)) throw new Error('Tệp không phải bản sao lưu của sổ doanh thu.')
  const invalid = list.findIndex((item) => !isEntry(item))
  if (invalid !== -1) throw new Error(`Dòng thứ ${invalid + 1} trong tệp sao lưu không hợp lệ.`)
  return list as Entry[]
}

/** Adds the backup to what is already there; an entry with the same id is replaced. */
export function mergeEntries(current: Entry[], incoming: Entry[]): Entry[] {
  const byId = new Map(current.map((e) => [e.id, e]))
  for (const entry of incoming) byId.set(entry.id, entry)
  return [...byId.values()]
}

import { isEntry, type Entry } from './entry'

export type BackupFileProblem = 'not-a-backup' | 'bad-entry'

/** Why a file cannot be read as a backup. */
export class BackupFileError extends Error {
  constructor(
    readonly problem: BackupFileProblem,
    /** Which entry is broken, counted from 1; 0 when it is the file as a whole. */
    readonly position = 0,
  ) {
    super(`backup file: ${problem}`)
  }
}

/**
 * Reads a backup file; skips nothing silently. Throws SyntaxError when the file is not JSON, and BackupFileError
 * when it is no backup or an entry is broken.
 */
export function parseBackup(json: string): Entry[] {
  const data: unknown = JSON.parse(json)
  const list = Array.isArray(data) ? data : (data as { entries?: unknown } | null)?.entries
  if (!Array.isArray(list)) throw new BackupFileError('not-a-backup')
  const invalid = list.findIndex((item) => !isEntry(item))
  if (invalid !== -1) throw new BackupFileError('bad-entry', invalid + 1)
  return list as Entry[]
}

/** Adds the backup to what is already there; an entry with the same id is replaced. */
export function mergeEntries(current: Entry[], incoming: Entry[]): Entry[] {
  const byId = new Map(current.map((e) => [e.id, e]))
  for (const entry of incoming) byId.set(entry.id, entry)
  return [...byId.values()]
}

/**
 * Takes one change out of the book again: each entry it touched goes back to what it was in `before`, or
 * goes away if it was not there. All others are left as they are now, also those that came in since.
 * Give only the entries nobody touched after that change (`standingChanges`).
 */
export function unmergeEntries(current: Entry[], touched: readonly { id: string }[], before: Entry[]): Entry[] {
  const old = new Map(before.map((e) => [e.id, e]))
  const byId = new Map(current.map((e) => [e.id, e]))
  for (const { id } of touched) {
    const entry = old.get(id)
    if (entry) byId.set(id, entry)
    else byId.delete(id)
  }
  // An entry that returns takes its old place in the list, not the end.
  const placed = new Map<string, Entry>()
  for (const { id } of before) {
    const entry = byId.get(id)
    if (entry) placed.set(id, entry)
  }
  for (const [id, entry] of byId) placed.set(id, entry)
  return [...placed.values()]
}

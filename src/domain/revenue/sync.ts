import type { Entry } from './entry'

// Keeping the same book on several devices. These are the rules only: what changed on this device,
// and how what another device did is folded in. Nothing here talks to a network.

/** One line of the book that this device changed: its new content, or null when it was removed. */
export interface BookChange {
  id: string
  entry: Entry | null
}

/** One line as the shared book holds it. */
export interface RemoteEntry {
  entry: Entry
  deleted: boolean
  /** When the shared book received it; only ever compared with other values from the same place. */
  updatedAt: string
}

const sameEntry = (a: Entry, b: Entry) =>
  a.date === b.date && a.amount === b.amount && a.method === b.method && a.note === b.note && a.scope === b.scope

/** What turned `before` into `after`: lines added, lines edited, and lines removed. */
export function diffBook(before: Entry[], after: Entry[]): BookChange[] {
  const old = new Map(before.map((e) => [e.id, e]))
  const changes: BookChange[] = []
  for (const entry of after) {
    const previous = old.get(entry.id)
    if (!previous || !sameEntry(previous, entry)) changes.push({ id: entry.id, entry })
    old.delete(entry.id)
  }
  for (const id of old.keys()) changes.push({ id, entry: null })
  return changes
}

/**
 * Those of `changes` nobody has touched since: the line is still as the change left it. Taking a change back
 * must stop at these, or it would throw away what was written, or bring back what was removed, afterwards.
 */
export function standingChanges(current: Entry[], changes: readonly BookChange[]): BookChange[] {
  const now = new Map(current.map((e) => [e.id, e]))
  return changes.filter(({ id, entry }) => {
    const there = now.get(id)
    return there && entry ? sameEntry(there, entry) : !there && !entry
  })
}

/**
 * Folds lines from the shared book into this device's book. A line this device changed and has not
 * sent yet (`pendingIds`) is left alone: it is sent next, and the shared book then keeps it.
 */
export function applyRemote(local: Entry[], remote: RemoteEntry[], pendingIds: ReadonlySet<string>): Entry[] {
  const byId = new Map(local.map((e) => [e.id, e]))
  for (const row of remote) {
    if (pendingIds.has(row.entry.id)) continue
    if (row.deleted) byId.delete(row.entry.id)
    else byId.set(row.entry.id, row.entry)
  }
  return [...byId.values()]
}

/**
 * The first time a device that already has a book joins an account that may have one too.
 * Nothing is overwritten blindly: a line both sides know is taken from the account (removed there
 * means removed here), and the lines only this device has are returned as `toSend`.
 */
export function joinBooks(local: Entry[], remote: RemoteEntry[]): { entries: Entry[]; toSend: Entry[] } {
  const known = new Set(remote.map((row) => row.entry.id))
  const toSend = local.filter((e) => !known.has(e.id))
  return { entries: applyRemote(local, remote, new Set()), toSend }
}

/** The latest moment among the lines received, to ask only for newer ones next time. */
export function latestUpdate(remote: RemoteEntry[], since: string | null): string | null {
  let latest = since
  for (const row of remote) if (latest === null || row.updatedAt > latest) latest = row.updatedAt
  return latest
}

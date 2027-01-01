import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js'
import { AccountLockedError, type RemoteBook, type RemoteShop } from '../../application/ports'
import { isEntry, type Entry } from '../../domain/revenue/entry'
import type { BookChange, RemoteEntry } from '../../domain/revenue/sync'
import type { SharedSettings } from '../../domain/settings/settings'

/** A row of public.entries as it travels. shop_id is never sent: the database fills it in from who is signed in. */
interface EntryRow {
  id: string
  date: string
  amount: number
  method: string
  note: string
  scope: string | null
  deleted_at: string | null
  updated_at: string
}

const COLUMNS = 'id,date,amount,method,note,scope,deleted_at,updated_at'
const PAGE = 1000

export function toRemoteEntry(row: EntryRow): RemoteEntry | null {
  const entry: Record<string, unknown> = {
    id: row.id,
    date: row.date,
    amount: Number(row.amount),
    method: row.method,
    note: row.note,
  }
  if (row.scope !== null) entry.scope = row.scope
  if (!isEntry(entry)) return null
  return { entry, deleted: row.deleted_at !== null, updatedAt: row.updated_at }
}

export const toRow = (entry: Entry): Omit<EntryRow, 'updated_at'> => ({
  id: entry.id,
  date: entry.date,
  amount: entry.amount,
  method: entry.method,
  note: entry.note,
  scope: entry.scope ?? null,
  deleted_at: null,
})

function chunks<T>(list: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

/** The rules on both tables raise this themselves (private.caller_not_locked); other refusals share the code, not the words. */
const problemOf = (error: PostgrestError): Error =>
  error.code === '42501' && error.message === 'account locked' ? new AccountLockedError(error) : error

export class SupabaseBook implements RemoteBook {
  constructor(private readonly client: SupabaseClient) {}

  async pullEntries(since: string | null): Promise<RemoteEntry[]> {
    const rows: RemoteEntry[] = []
    for (let from = 0; ; from += PAGE) {
      let query = this.client.from('entries').select(COLUMNS)
      // "From this moment on", not "after": a line received in the same instant is not skipped.
      if (since !== null) query = query.gte('updated_at', since)
      const { data, error } = await query
        .order('updated_at')
        .order('id')
        .range(from, from + PAGE - 1)
      if (error) throw problemOf(error)
      for (const row of data as EntryRow[]) {
        const entry = toRemoteEntry(row)
        if (entry) rows.push(entry)
        else console.error('Bỏ qua một dòng không hợp lệ từ tài khoản', row.id)
      }
      if (data.length < PAGE) return rows
    }
  }

  async pushEntries(changes: BookChange[]): Promise<void> {
    const kept = changes.flatMap((change) => (change.entry ? [toRow(change.entry)] : []))
    const removed = changes.filter((change) => change.entry === null).map((change) => change.id)
    for (const rows of chunks(kept, 500)) {
      const { error } = await this.client.from('entries').upsert(rows, { onConflict: 'shop_id,id' })
      if (error) throw problemOf(error)
    }
    for (const ids of chunks(removed, 100)) {
      // A line that never reached the account matches nothing here, which is the right outcome.
      const { error } = await this.client.from('entries').update({ deleted_at: new Date().toISOString() }).in('id', ids)
      if (error) throw problemOf(error)
    }
  }

  async pullShop(): Promise<RemoteShop | null> {
    const { data, error } = await this.client.from('shops').select('data,updated_at').maybeSingle()
    if (error) throw problemOf(error)
    return data ? { data: data.data as unknown, updatedAt: data.updated_at as string } : null
  }

  async pushShop(shop: SharedSettings): Promise<string> {
    const { data, error } = await this.client
      .from('shops')
      .upsert({ data: shop }, { onConflict: 'id' })
      .select('updated_at')
      .single()
    if (error) throw problemOf(error)
    return data.updated_at as string
  }
}

export const supabaseBook = (client: SupabaseClient): RemoteBook => new SupabaseBook(client)

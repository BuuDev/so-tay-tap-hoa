-- How much one shop may keep. The database is shared, so a single account must not be able to fill it.
-- 30,000 lines (removed ones included, they still take room) and 5 MB of notes: about 20 lines a day for
-- four years. The message 'shop quota exceeded' is stable: clients may look for it.

create function public.enforce_shop_quota()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  shop uuid;
  line_count bigint;
  note_bytes bigint;
begin
  for shop in select distinct c.shop_id from changed c order by c.shop_id loop
    -- One write at a time per shop, so two sent together cannot each pass on what the other has not stored yet.
    perform pg_advisory_xact_lock(hashtextextended(shop::text, 0));
    select count(*), coalesce(sum(octet_length(e.note)), 0)
      into line_count, note_bytes
      from public.entries e
      where e.shop_id = shop;
    if line_count > 30000 or note_bytes > 5 * 1024 * 1024 then
      raise exception 'shop quota exceeded';
    end if;
  end loop;
  return null;
end;
$$;

-- Notes can also grow by editing lines that are already there. Only an edit that makes the notes longer is
-- checked, so correcting, shortening and removing lines always works.
create function public.enforce_shop_note_quota()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  shop uuid;
  note_bytes bigint;
begin
  for shop in
    select c.shop_id
      from (
        select n.shop_id, octet_length(n.note) as bytes from changed n
        union all
        select o.shop_id, -octet_length(o.note) from replaced o
      ) c
      group by c.shop_id
      having sum(c.bytes) > 0
      order by c.shop_id
  loop
    perform pg_advisory_xact_lock(hashtextextended(shop::text, 0));
    select coalesce(sum(octet_length(e.note)), 0)
      into note_bytes
      from public.entries e
      where e.shop_id = shop;
    if note_bytes > 5 * 1024 * 1024 then
      raise exception 'shop quota exceeded';
    end if;
  end loop;
  return null;
end;
$$;

revoke execute on function public.enforce_shop_quota() from public, anon, authenticated;
revoke execute on function public.enforce_shop_note_quota() from public, anon, authenticated;

create trigger entries_quota_insert after insert on public.entries
  referencing new table as changed
  for each statement execute function public.enforce_shop_quota();
create trigger entries_quota_update after update on public.entries
  referencing old table as replaced new table as changed
  for each statement execute function public.enforce_shop_note_quota();

-- ----- A shop chooses its own name, so the admin page takes no more than a name's worth of it -----

create or replace function public.admin_shop_stats()
returns table (shop_id uuid, shop_name text, entry_count bigint, last_synced_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(s.id, e.shop_id),
    left(coalesce(s.data ->> 'shopName', ''), 100),
    coalesce(e.entry_count, 0),
    e.last_synced_at
  from public.shops s
  full join (
    select
      entries.shop_id,
      count(*) filter (where entries.deleted_at is null) as entry_count,
      max(entries.updated_at) as last_synced_at
    from public.entries
    group by entries.shop_id
  ) e on e.shop_id = s.id
$$;

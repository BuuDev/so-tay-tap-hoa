-- What the admin page needs to see how full things are: lines and bytes per shop, and the size of the database.
-- Counts, sizes and times only. Never add an amount of money here.

-- ----- One line per shop -----
-- Returning more columns means a new function; "create or replace" cannot do it. New here:
-- line_count and note_bytes count removed lines too, exactly as enforce_shop_quota() does, and last_synced_at
-- also looks at the shop's details, not only at the lines.

drop function public.admin_shop_stats();

create function public.admin_shop_stats()
returns table (
  shop_id uuid,
  shop_name text,
  entry_count bigint,
  line_count bigint,
  note_bytes bigint,
  last_synced_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(s.id, e.shop_id),
    left(coalesce(s.data ->> 'shopName', ''), 100),
    coalesce(e.entry_count, 0),
    coalesce(e.line_count, 0),
    coalesce(e.note_bytes, 0),
    -- "greatest" skips nulls.
    greatest(e.last_entry_at, s.updated_at)
  from public.shops s
  full join (
    select
      entries.shop_id,
      count(*) filter (where entries.deleted_at is null) as entry_count,
      count(*) as line_count,
      sum(octet_length(entries.note)) as note_bytes,
      max(entries.updated_at) as last_entry_at
    from public.entries
    group by entries.shop_id
  ) e on e.shop_id = s.id
$$;

-- A dropped function takes its grants with it, and a new one is open to everybody until this.
revoke all on function public.admin_shop_stats() from public, anon, authenticated;
grant execute on function public.admin_shop_stats() to service_role;

-- ----- How much room the whole database takes -----

create function public.admin_database_size()
returns bigint
language sql
stable
security invoker
set search_path = ''
as $$
  select pg_catalog.pg_database_size(pg_catalog.current_database())
$$;

revoke all on function public.admin_database_size() from public, anon, authenticated;
grant execute on function public.admin_database_size() to service_role;

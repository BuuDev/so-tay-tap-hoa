-- Who may manage the shops' accounts, and what the admin page may know about a shop.
-- Nothing here is readable with the public key: only the `admin` Edge Function (service_role) uses it.

-- ----- Administrators: ordinary accounts listed here by hand -----

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- No policy on purpose: with RLS on, nobody who signs in can read or change this list.
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select, insert, delete on public.admins to service_role;

-- ----- One line per shop for the admin page. Never add an amount of money here -----

create function public.admin_shop_stats()
returns table (shop_id uuid, shop_name text, entry_count bigint, last_synced_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(s.id, e.shop_id),
    coalesce(s.data ->> 'shopName', ''),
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

revoke execute on function public.admin_shop_stats() from public, anon, authenticated;
grant execute on function public.admin_shop_stats() to service_role;

-- ----- A locked account stops at once -----
-- Locking an account stops signing in and renewing a session, but a phone that is already signed in
-- holds a pass that stays valid for up to an hour. These rules close that hour. They only ever take
-- access away: the existing policies still decide whose rows are whose.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- Answers only about the caller. It raises instead of answering false, so a locked phone is told it
-- could not sync rather than being shown an empty book.
create function private.caller_not_locked()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from auth.users u where u.id = (select auth.uid()) and u.banned_until > now()) then
    raise exception 'account locked' using errcode = '42501';
  end if;
  return true;
end;
$$;

revoke execute on function private.caller_not_locked() from public, anon;
grant execute on function private.caller_not_locked() to authenticated;

create policy shops_not_locked on public.shops as restrictive for all to authenticated
  using ((select private.caller_not_locked()))
  with check ((select private.caller_not_locked()));
create policy entries_not_locked on public.entries as restrictive for all to authenticated
  using ((select private.caller_not_locked()))
  with check ((select private.caller_not_locked()));

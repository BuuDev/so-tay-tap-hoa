-- The book of one shop, kept on its account so a phone and a laptop show the same one.
-- One account (auth.users row) is one shop. Every row belongs to the account that wrote it,
-- and nobody else can read or change it.

-- ----- When a row was last received: set here, never taken from a device's clock -----

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

-- ----- The shop's details: one row per account -----

create table public.shops (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- Name, owner, tax code, address, tax rates, ticked guide steps, notebook totals, closed days.
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 262144),
  updated_at timestamptz not null default clock_timestamp()
);

create trigger shops_touch before insert or update on public.shops
  for each row execute function public.touch_updated_at();

alter table public.shops enable row level security;

create policy shops_select on public.shops for select to authenticated
  using (id = (select auth.uid()));
create policy shops_insert on public.shops for insert to authenticated
  with check (id = (select auth.uid()));
create policy shops_update on public.shops for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ----- The lines of the book -----

create table public.entries (
  shop_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Made up by the device that wrote the line, so it is only unique within one shop.
  id text not null check (char_length(id) between 1 and 100),
  date date not null,
  -- Whole VND.
  amount bigint not null check (amount > 0 and amount <= 9007199254740991),
  method text not null check (method in ('cash', 'transfer')),
  note text not null default '' check (char_length(note) <= 2000),
  scope text check (scope = 'month'),
  -- A removed line stays as a marker, so the other devices learn it was removed.
  deleted_at timestamptz,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (shop_id, id)
);

create index entries_shop_updated on public.entries (shop_id, updated_at);

create trigger entries_touch before insert or update on public.entries
  for each row execute function public.touch_updated_at();

alter table public.entries enable row level security;

create policy entries_select on public.entries for select to authenticated
  using (shop_id = (select auth.uid()));
create policy entries_insert on public.entries for insert to authenticated
  with check (shop_id = (select auth.uid()));
create policy entries_update on public.entries for update to authenticated
  using (shop_id = (select auth.uid()))
  with check (shop_id = (select auth.uid()));

-- No delete policy on either table: lines are marked removed, never erased, and a shop's row goes
-- only when its account does. People who are not signed in get nothing at all.
revoke all on public.shops, public.entries from anon, authenticated;
grant select, insert, update on public.shops, public.entries to authenticated;

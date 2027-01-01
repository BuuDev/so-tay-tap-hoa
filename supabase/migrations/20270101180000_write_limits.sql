-- How much one account may write at a time. The quota limits what a shop keeps; these limits are about the
-- writing itself, because every rewritten line leaves its old copy on disk until the database cleans up.

-- ----- One write at a time per shop, and how many lines it has before the write -----

create function public.begin_entries_write()
returns trigger
language plpgsql
set search_path = ''
-- Waiting holds a connection that all shops share. Whoever waits longer gets an ordinary error and sends again later.
set lock_timeout = '3s'
as $$
declare
  shop uuid := auth.uid();
begin
  perform set_config('shop_write.' || lower(tg_op), '0', true);
  -- No signed-in shop (the secret key, a migration): the check after the write still applies.
  if shop is null then
    return null;
  end if;
  -- The same lock as in the quota checks, taken before any line is, so two writes cannot wait for each other in a ring.
  perform pg_advisory_xact_lock(hashtextextended(shop::text, 0));
  if tg_op = 'INSERT' then
    perform set_config('shop_write.lines',
      (select count(*) from public.entries e where e.shop_id = shop)::text, true);
  end if;
  return null;
end;
$$;

-- ----- At most 1,000 lines in one write -----
-- The app sends 500 at a time. Lines are written one by one, so a write that is refused has already put down up to
-- 1,000 copies, and never more: no worse than a write that is allowed. An upsert counts its lines once as inserts
-- and the ones already there once as updates, each against its own 1,000. Both messages are stable.

create function public.limit_entries_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  counter text := 'shop_write.' || lower(tg_op);
  written int := current_setting(counter)::int + 1;
  line_count bigint;
begin
  if written > 1000 then
    raise exception 'too many rows in one write';
  end if;
  perform set_config(counter, written::text, true);

  -- A shop that is full is stopped at the first line too many, instead of after all of them are written. The lock
  -- taken above keeps the count true. A line that is already there takes no more room.
  if tg_op = 'INSERT' and new.shop_id = auth.uid()
    and not exists (select 1 from public.entries e where e.shop_id = new.shop_id and e.id = new.id)
  then
    line_count := current_setting('shop_write.lines')::bigint + 1;
    if line_count > 30000 then
      raise exception 'shop quota exceeded';
    end if;
    perform set_config('shop_write.lines', line_count::text, true);
  end if;
  return new;
end;
$$;

revoke execute on function public.begin_entries_write() from public, anon, authenticated;
revoke execute on function public.limit_entries_write() from public, anon, authenticated;

create trigger entries_begin_write before insert or update on public.entries
  for each statement execute function public.begin_entries_write();
create trigger entries_limit_write before insert or update on public.entries
  for each row execute function public.limit_entries_write();

-- The checks after the write stay: they alone count the notes, and they also cover the secret key.
alter function public.enforce_shop_quota() set lock_timeout = '3s';
alter function public.enforce_shop_note_quota() set lock_timeout = '3s';

-- ----- The id of a line -----
-- The app makes up 36 characters at most (a UUID). Bytes, because the index stores bytes.

alter table public.entries
  drop constraint entries_id_check,
  add constraint entries_id_check check (char_length(id) >= 1 and octet_length(id) <= 64);

-- ----- Clean up old copies sooner: after 2% of a table has changed, not 20% -----

alter table public.entries set (autovacuum_vacuum_scale_factor = 0.02);
alter table public.shops set (autovacuum_vacuum_scale_factor = 0.02);

-- ----- What an account may write about itself -----
-- Anybody signed in may add to their own user_metadata, a megabyte at a time and without end. The app keeps one
-- phone number there. Only a change to that column is looked at, so managing the account always works.

create function private.limit_user_metadata()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'user metadata too large';
end;
$$;

revoke execute on function private.limit_user_metadata() from public, anon, authenticated;

create trigger limit_user_metadata before update on auth.users
  for each row
  when (
    new.raw_user_meta_data is distinct from old.raw_user_meta_data
    and octet_length(new.raw_user_meta_data::text) > 4096
  )
  execute function private.limit_user_metadata();

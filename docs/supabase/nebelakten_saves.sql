-- Nebelakten: Cloud-Spielstände (im Supabase-Projekt Diceduel bereits angewendet am 2026-11-29, Migration "nebelakten_saves").
create table public.nebelakten_saves (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot smallint not null check (slot between 1 and 3),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) < 4000000),
  save_rev integer not null default 0,
  client_saved_at timestamptz not null default now(),
  device_id text not null default '' check (length(device_id) <= 64),
  updated_at timestamptz not null default now(),
  prev_payload jsonb,
  prev_client_saved_at timestamptz,
  primary key (user_id, slot)
);
alter table public.nebelakten_saves enable row level security;
create policy nebelakten_saves_select_own on public.nebelakten_saves for select to authenticated
  using ((select auth.uid()) = user_id);
create policy nebelakten_saves_insert_own on public.nebelakten_saves for insert to authenticated
  with check ((select auth.uid()) = user_id and coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false);
create policy nebelakten_saves_update_own on public.nebelakten_saves for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false);
create policy nebelakten_saves_delete_own on public.nebelakten_saves for delete to authenticated
  using ((select auth.uid()) = user_id);
create or replace function public.nebelakten_saves_before_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.payload is distinct from old.payload then
    new.prev_payload := old.payload;
    new.prev_client_saved_at := old.client_saved_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger nebelakten_saves_bu before update on public.nebelakten_saves
  for each row execute function public.nebelakten_saves_before_update();
create or replace function public.nebelakten_saves_before_insert()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.prev_payload := null;
  new.prev_client_saved_at := null;
  return new;
end;
$$;
create trigger nebelakten_saves_bi before insert on public.nebelakten_saves
  for each row execute function public.nebelakten_saves_before_insert();
revoke all on public.nebelakten_saves from anon;
grant select, insert, update, delete on public.nebelakten_saves to authenticated;

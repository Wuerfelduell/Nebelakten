-- Nebelakten: Playtest-Notizen anlegen + Obergrenze 500 je Konto (Supabase-Projekt Diceduel, 2026-12-01).
-- = docs/supabase/nebelakten_playtest.sql (Tabelle, RLS, Rechte) + Grenze aus docs/qa/sicherheit2.md Nr. 02.
-- Einfügen: Supabase → SQL Editor → ganzen Text einfügen → Run (Warnung „destructive“ kommt nur wegen revoke).
begin;

create table public.nebelakten_playtest_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id text not null check (char_length(client_id) between 6 and 40),
  kategorie text not null check (kategorie in ('fehler', 'balance', 'text', 'idee')),
  text text not null check (char_length(text) between 1 and 2000),
  kontext jsonb not null default '{}'::jsonb check (jsonb_typeof(kontext) = 'object' and pg_column_size(kontext) < 20000),
  screenshot text check (screenshot is null or (char_length(screenshot) < 400000 and screenshot like 'data:image/jpeg;base64,%')),
  client_created_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create index nebelakten_playtest_notes_created on public.nebelakten_playtest_notes (created_at desc);

alter table public.nebelakten_playtest_notes enable row level security;

create policy nebelakten_playtest_select on public.nebelakten_playtest_notes for select to authenticated
  using (user_id = (select auth.uid()));
create policy nebelakten_playtest_insert on public.nebelakten_playtest_notes for insert to authenticated
  with check (user_id = (select auth.uid()) and coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false);
create policy nebelakten_playtest_delete on public.nebelakten_playtest_notes for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.nebelakten_playtest_notes from anon, authenticated;
grant select, delete on public.nebelakten_playtest_notes to authenticated;
grant insert (user_id, client_id, kategorie, text, kontext, screenshot, client_created_at) on public.nebelakten_playtest_notes to authenticated;

-- Obergrenze: höchstens 500 Notizen je Konto. Pro Konto eine Transaktionssperre, damit parallele Uploads die Grenze
-- nicht gemeinsam überschreiten. Ein erneuter Upload einer schon vorhandenen Notiz (ON CONFLICT DO NOTHING) zählt nicht.
create or replace function public.nebelakten_playtest_grenze()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.nebelakten_playtest_notes where user_id = new.user_id and client_id = new.client_id) then
    return new; -- Duplikat: der Konflikt verwirft die Zeile ohnehin
  end if;
  perform pg_advisory_xact_lock(hashtextextended('nebelakten_playtest:' || new.user_id::text, 0));
  if (select count(*) from public.nebelakten_playtest_notes where user_id = new.user_id) >= 500 then
    raise exception using errcode = '23514', message = 'playtest note quota';
  end if;
  return new;
end;
$$;
revoke all on function public.nebelakten_playtest_grenze() from public, anon, authenticated;
create trigger nebelakten_playtest_quota before insert on public.nebelakten_playtest_notes
  for each row execute function public.nebelakten_playtest_grenze();

commit;

-- Nebelakten: Playtest-Notizen (Supabase-Projekt Diceduel, Migration "nebelakten_playtest", 2026-11-29, live über nebelakten_playtest_grenze.sql (01.12.2026, inkl. Grenze 500)).
-- Einfügen: Supabase → SQL Editor → diesen Text einfügen → Run. Würfelduell-Tabellen (dd_*) bleiben unberührt.
--
-- Das Spiel (src/ui/PlaytestUi.js, src/net/PlaytestCloud.js) lädt Notizen hoch, wenn ein Konto angemeldet ist.
-- Je Notiz: Kategorie, Text, Spielzusammenhang (jsonb: Ort, Kapitel, Pfad/Sequenz beider Spieler, Schwierigkeit,
-- Spieluhr, letzter Kampf …) und optional ein kleines Bildschirmfoto als JPEG-Daten-URL (480 Pixel breit, ~20–40 KB).
--
-- Sichtbarkeit (Row-Level-Security): jedes Konto sieht, schreibt und löscht nur seine eigenen Notizen.
-- Anonyme Konten dürfen nichts anlegen. Ändern geht nicht (Notizen sind ein Protokoll).
-- Alle Notizen aller Tester liest man im Supabase-Dashboard (Table Editor oder SQL, dort gilt RLS nicht), z. B.:
--   select created_at, kategorie, text, kontext->>'ort' as ort, kontext->'spieler1'->'pfad'->>'name' as pfad
--   from public.nebelakten_playtest_notes order by created_at desc;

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

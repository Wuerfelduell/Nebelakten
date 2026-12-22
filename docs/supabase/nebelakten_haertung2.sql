-- Nebelakten Härtung 2 (22.12.2026). Einmal komplett im Supabase SQL-Editor ausführen. Mehrfaches Ausführen schadet nicht.
-- Fasst nur Nebelakten-Tabellen an. Würfelduell (dd_*) und die Tabelle "Profiles" bleiben unberührt.

begin;

-- Interner Bereich, nicht über die API erreichbar (keine Rechte für anon/authenticated).
create schema if not exists nebelakten_private;
revoke all on schema nebelakten_private from public, anon, authenticated;

-- Geheimes Salz: IP-Adressen werden nur als Prüfsumme mit Salz gespeichert, nie im Klartext.
create table if not exists nebelakten_private.salz (id int primary key default 1 check (id = 1), wert text not null);
insert into nebelakten_private.salz (wert) values (encode(gen_random_uuid()::text::bytea, 'hex') || encode(gen_random_uuid()::text::bytea, 'hex'))
  on conflict (id) do nothing;

create or replace function nebelakten_private.ip_hash(p_ip text) returns text
language sql stable security definer set search_path = '' as $$
  select encode(sha256(convert_to(coalesce(nullif(btrim(p_ip), ''), 'unbekannt') || '|' || (select wert from nebelakten_private.salz where id = 1), 'UTF8')), 'hex');
$$;
revoke all on function nebelakten_private.ip_hash(text) from public, anon, authenticated;

-- IP der aktuellen API-Anfrage (erster Eintrag von X-Forwarded-For), sonst null.
create or replace function nebelakten_private.anfrage_ip() returns text
language sql stable set search_path = '' as $$
  select nullif(btrim(split_part(coalesce((nullif(current_setting('request.headers', true), '')::json) ->> 'x-forwarded-for', ''), ',', 1)), '');
$$;
revoke all on function nebelakten_private.anfrage_ip() from public, anon, authenticated;

-- 1) Fragebogen: bleibt OHNE Konto, aber Grenzen je Anschluss statt nur für alle zusammen ---------------------------------
alter table public.nebelakten_fragebogen add column if not exists ip_hash text;
create index if not exists nebelakten_fragebogen_ip on public.nebelakten_fragebogen (ip_hash, created_at desc);

create or replace function public.nebelakten_fragebogen_grenze() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  h text := nebelakten_private.ip_hash(nebelakten_private.anfrage_ip());
begin
  new.ip_hash := h; -- Spalte ist für Clients nicht beschreibbar, wird hier immer gesetzt
  perform pg_advisory_xact_lock(hashtextextended('nebelakten_fragebogen', 0));
  if (select count(*) from public.nebelakten_fragebogen where ip_hash = h and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.nebelakten_fragebogen where ip_hash = h and created_at > now() - interval '1 day') >= 8 then
    raise exception 'fragebogen_zu_viele' using errcode = 'P0001';
  end if;
  if (select count(*) from public.nebelakten_fragebogen where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'fragebogen_zu_viele' using errcode = 'P0001';
  end if;
  if (select count(*) from public.nebelakten_fragebogen) >= 2000
     or pg_total_relation_size('public.nebelakten_fragebogen') > 40 * 1024 * 1024 then
    raise exception 'fragebogen_voll' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.nebelakten_fragebogen_grenze() from public, anon, authenticated;
drop trigger if exists nebelakten_fragebogen_grenze on public.nebelakten_fragebogen;
create trigger nebelakten_fragebogen_grenze before insert on public.nebelakten_fragebogen
  for each row execute function public.nebelakten_fragebogen_grenze();

-- 2) Cloud-Spielstände: 1 MB je Stand reicht (heute größter Stand ~25 KB), Tabelle insgesamt höchstens 150 MB ----------
alter table public.nebelakten_saves drop constraint if exists nebelakten_saves_payload_check;
alter table public.nebelakten_saves add constraint nebelakten_saves_payload_check
  check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) < 1000000);

create or replace function public.nebelakten_saves_grenze() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if pg_total_relation_size('public.nebelakten_saves') > 150 * 1024 * 1024
     and (tg_op = 'INSERT' or pg_column_size(new.payload) > pg_column_size(old.payload)) then
    raise exception 'cloud_voll' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.nebelakten_saves_grenze() from public, anon, authenticated;
drop trigger if exists nebelakten_saves_grenze on public.nebelakten_saves;
create trigger nebelakten_saves_grenze before insert or update on public.nebelakten_saves
  for each row execute function public.nebelakten_saves_grenze();

-- 3) Playtest-Notizen: je Konto 150 Notizen, 20 MB, 40 je Stunde; Tabelle insgesamt höchstens 100 MB --------------------
create or replace function public.nebelakten_playtest_grenze() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.nebelakten_playtest_notes where user_id = new.user_id and client_id = new.client_id) then
    return new; -- Duplikat: der Konflikt verwirft die Zeile ohnehin
  end if;
  perform pg_advisory_xact_lock(hashtextextended('nebelakten_playtest:' || new.user_id::text, 0));
  if (select count(*) from public.nebelakten_playtest_notes where user_id = new.user_id) >= 150
     or (select coalesce(sum(pg_column_size(t.*)), 0) from public.nebelakten_playtest_notes t where t.user_id = new.user_id) > 20 * 1024 * 1024
     or (select count(*) from public.nebelakten_playtest_notes where user_id = new.user_id and created_at > now() - interval '1 hour') >= 40
     or pg_total_relation_size('public.nebelakten_playtest_notes') > 100 * 1024 * 1024 then
    raise exception using errcode = '23514', message = 'playtest note quota';
  end if;
  return new;
end $$;
revoke all on function public.nebelakten_playtest_grenze() from public, anon, authenticated;
drop trigger if exists nebelakten_playtest_quota on public.nebelakten_playtest_notes;
create trigger nebelakten_playtest_quota before insert on public.nebelakten_playtest_notes
  for each row execute function public.nebelakten_playtest_grenze();

-- 4) TURN-Zugänge (Online-Koop-Umleitung): nur die Edge Function "nebelakten-turn" (service_role) kommt hier heran -------
create table if not exists nebelakten_private.turn_abruf (ip_hash text not null, at timestamptz not null default now());
create index if not exists turn_abruf_ip on nebelakten_private.turn_abruf (ip_hash, at desc);
create table if not exists nebelakten_private.turn_zugang (
  id bigint generated always as identity primary key,
  ice jsonb not null,
  nutzbar_ab timestamptz not null,
  gilt_bis timestamptz not null,
  created_at timestamptz not null default now()
);

-- Darf diese IP gerade Zugänge abholen? Höchstens 20 je Stunde. Räumt alte Einträge mit auf.
create or replace function public.nebelakten_turn_darf(p_ip text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare h text := nebelakten_private.ip_hash(p_ip);
begin
  delete from nebelakten_private.turn_abruf where at < now() - interval '1 day';
  if (select count(*) from nebelakten_private.turn_abruf where ip_hash = h and at > now() - interval '1 hour') >= 20 then
    return false;
  end if;
  insert into nebelakten_private.turn_abruf (ip_hash) values (h);
  return true;
end $$;

-- Aktueller Zugang (bevorzugt einer, der schon überall gilt) und ob ein neuer angelegt werden soll (weniger als 6 h übrig).
create or replace function public.nebelakten_turn_aktuell() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'ice', (select z.ice from nebelakten_private.turn_zugang z where z.gilt_bis > now() + interval '1 hour'
             order by (z.nutzbar_ab <= now()) desc, z.gilt_bis desc limit 1),
    'neu_noetig', not exists (select 1 from nebelakten_private.turn_zugang z where z.gilt_bis > now() + interval '6 hours'));
$$;

create or replace function public.nebelakten_turn_speichern(p_ice jsonb, p_gilt_sekunden int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('nebelakten_turn', 0));
  if exists (select 1 from nebelakten_private.turn_zugang z where z.gilt_bis > now() + interval '6 hours') then return; end if;
  delete from nebelakten_private.turn_zugang where gilt_bis < now();
  -- Metered braucht bis zu 2 Minuten, bis ein neuer Zugang überall gilt.
  insert into nebelakten_private.turn_zugang (ice, nutzbar_ab, gilt_bis)
    values (p_ice, now() + interval '2 minutes', now() + make_interval(secs => p_gilt_sekunden));
end $$;

revoke all on function public.nebelakten_turn_darf(text) from public, anon, authenticated;
revoke all on function public.nebelakten_turn_aktuell() from public, anon, authenticated;
revoke all on function public.nebelakten_turn_speichern(jsonb, int) from public, anon, authenticated;
grant execute on function public.nebelakten_turn_darf(text) to service_role;
grant execute on function public.nebelakten_turn_aktuell() to service_role;
grant execute on function public.nebelakten_turn_speichern(jsonb, int) to service_role;

commit;

-- Kontrolle: muss eine Zeile mit "ok" liefern.
select 'ok' as haertung2,
  (select count(*) from pg_trigger where tgname in ('nebelakten_fragebogen_grenze', 'nebelakten_saves_grenze', 'nebelakten_playtest_quota')) as trigger_3;

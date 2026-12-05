-- Nebelakten: Anzeigename, Freundesliste, Koop-Einladungen, Online-Status (Supabase-Projekt Diceduel, Migration
-- "nebelakten_freunde", angewendet am 2026-11-29). Würfelduell-Tabellen (dd_*) und "Profiles" bleiben unberührt.
--
-- Sichtbarkeit (Row-Level-Security):
--  * nebelakten_profiles: jedes Konto sieht sich selbst und seine bestätigten Freunde. Fremde findet man nur über die
--    Funktion nebelakten_add_friend (genauer Name oder genauer Freundescode, keine Suche, keine Liste).
--  * nebelakten_friends: ein Eintrag je Paar (user_a < user_b), sichtbar nur für die beiden. Anlegen und Annehmen nur
--    über die Funktionen, Löschen (entfernen, ablehnen, zurückziehen) darf jede der beiden Seiten.
--  * nebelakten_invites: Einladung in einen Koop-Raum, nur an bestätigte Freunde, sichtbar für Absender und Empfänger,
--    läuft nach 10 Minuten ab.
-- Anonyme Konten (is_anonymous) dürfen nichts anlegen.

create or replace function public.nebelakten_new_code()
returns text language plpgsql volatile set search_path = '' as $$
declare
  chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  s text := '';
begin
  for i in 1..6 loop
    s := s || substr(chars, 1 + floor(random() * 32)::int, 1);
  end loop;
  return s;
end;
$$;

create table public.nebelakten_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (
    char_length(display_name) between 3 and 20
    and display_name ~ '^[A-Za-z0-9ÄÖÜäöüß][A-Za-z0-9ÄÖÜäöüß _.-]*[A-Za-z0-9ÄÖÜäöüß]$'
    and display_name !~ '  '),
  friend_code text not null unique default public.nebelakten_new_code() check (friend_code ~ '^[A-Z2-9]{6}$'),
  last_seen timestamptz,
  activity text not null default '' check (activity in ('', 'menu', 'spiel', 'raum', 'koop')),
  created_at timestamptz not null default now()
);
create unique index nebelakten_profiles_name_key on public.nebelakten_profiles (lower(display_name));

create table public.nebelakten_friends (
  user_a uuid not null references auth.users(id) on delete cascade,
  user_b uuid not null references auth.users(id) on delete cascade,
  requested_by uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  primary key (user_a, user_b),
  check (user_a < user_b),
  check (requested_by in (user_a, user_b))
);
create index nebelakten_friends_b on public.nebelakten_friends (user_b);

create table public.nebelakten_invites (
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  room_code text not null check (room_code ~ '^[A-HJ-NP-Z2-9]{5}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '10 minutes',
  primary key (from_user, to_user),
  check (from_user <> to_user)
);
create index nebelakten_invites_to on public.nebelakten_invites (to_user);

-- Zeiten setzt immer der Server (auch beim erneuten Einladen per upsert): 10 Minuten gültig
create or replace function public.nebelakten_invites_stamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.created_at := now();
  new.expires_at := now() + interval '10 minutes';
  return new;
end;
$$;
create trigger nebelakten_invites_bi before insert or update on public.nebelakten_invites
  for each row execute function public.nebelakten_invites_stamp();

alter table public.nebelakten_profiles enable row level security;
alter table public.nebelakten_friends enable row level security;
alter table public.nebelakten_invites enable row level security;

-- Hilfsfunktionen für die Regeln (security definer, damit die Regeln sich nicht gegenseitig abfragen müssen)
create or replace function public.nebelakten_is_friend(other uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.nebelakten_friends f
    where f.status = 'accepted'
      and f.user_a = least((select auth.uid()), other)
      and f.user_b = greatest((select auth.uid()), other)
  );
$$;
create or replace function public.nebelakten_not_anon()
returns boolean language sql stable set search_path = '' as $$
  select coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false;
$$;

-- Profile
create policy nebelakten_profiles_select on public.nebelakten_profiles for select to authenticated
  using (user_id = (select auth.uid()) or public.nebelakten_is_friend(user_id));
create policy nebelakten_profiles_insert on public.nebelakten_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and public.nebelakten_not_anon());
create policy nebelakten_profiles_update on public.nebelakten_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.nebelakten_not_anon());

-- Freundschaften: lesen und löschen, anlegen/annehmen nur über die Funktionen unten
create policy nebelakten_friends_select on public.nebelakten_friends for select to authenticated
  using ((select auth.uid()) in (user_a, user_b));
create policy nebelakten_friends_delete on public.nebelakten_friends for delete to authenticated
  using ((select auth.uid()) in (user_a, user_b));

-- Einladungen
create policy nebelakten_invites_select on public.nebelakten_invites for select to authenticated
  using ((select auth.uid()) in (from_user, to_user));
create policy nebelakten_invites_insert on public.nebelakten_invites for insert to authenticated
  with check (from_user = (select auth.uid()) and public.nebelakten_not_anon() and public.nebelakten_is_friend(to_user));
create policy nebelakten_invites_update on public.nebelakten_invites for update to authenticated
  using (from_user = (select auth.uid()))
  with check (from_user = (select auth.uid()) and public.nebelakten_is_friend(to_user));
create policy nebelakten_invites_delete on public.nebelakten_invites for delete to authenticated
  using ((select auth.uid()) in (from_user, to_user));

revoke all on public.nebelakten_profiles, public.nebelakten_friends, public.nebelakten_invites from anon, authenticated;
grant select on public.nebelakten_profiles to authenticated;
grant insert (user_id, display_name) on public.nebelakten_profiles to authenticated;
grant update (display_name, last_seen, activity) on public.nebelakten_profiles to authenticated;
grant select, delete on public.nebelakten_friends to authenticated;
grant select, insert, update, delete on public.nebelakten_invites to authenticated;

-- Eigenes Profil anlegen (falls noch keins da ist). Ist der Wunschname vergeben, wird eine Zahl angehängt.
create or replace function public.nebelakten_ensure_profile(p_name text)
returns public.nebelakten_profiles language plpgsql security invoker set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  base text;
  cand text;
  r public.nebelakten_profiles;
begin
  if me is null or not public.nebelakten_not_anon() then raise exception 'not allowed'; end if;
  select * into r from public.nebelakten_profiles where user_id = me;
  if found then return r; end if;
  base := regexp_replace(coalesce(p_name, ''), '[^A-Za-z0-9ÄÖÜäöüß_.-]', '', 'g');
  base := regexp_replace(base, '^[_.-]+|[_.-]+$', '', 'g');
  if char_length(base) < 3 then base := 'Ermittler'; end if;
  base := left(base, 16);
  for i in 0..40 loop
    cand := case when i = 0 then base else base || (floor(random() * 9000) + 1000)::int::text end;
    begin
      insert into public.nebelakten_profiles (user_id, display_name) values (me, cand) returning * into r;
      return r;
    exception when unique_violation then
      -- Name (oder sehr selten der Freundescode) schon vergeben: nächster Versuch
    end;
  end loop;
  raise exception 'no free name';
end;
$$;

-- Freund per genauem Namen oder Freundescode hinzufügen. Ergebnis: {result, name}
--   sent      Anfrage geschickt          accepted  hatte selbst schon angefragt: jetzt befreundet
--   pending   schon angefragt            already   schon befreundet
--   self      das bist du                notfound  niemand mit diesem Namen/Code
--   limit     zu viele offene Anfragen   noprofile eigenes Profil fehlt
create or replace function public.nebelakten_add_friend(p_query text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  q text := btrim(coalesce(p_query, ''));
  other public.nebelakten_profiles;
  f public.nebelakten_friends;
  a uuid;
  b uuid;
begin
  if me is null or not public.nebelakten_not_anon() then raise exception 'not allowed'; end if;
  if not exists (select 1 from public.nebelakten_profiles where user_id = me) then return jsonb_build_object('result', 'noprofile'); end if;
  if char_length(q) < 3 or char_length(q) > 20 then return jsonb_build_object('result', 'notfound'); end if;
  select * into other from public.nebelakten_profiles where friend_code = upper(replace(q, ' ', ''));
  if not found then select * into other from public.nebelakten_profiles where lower(display_name) = lower(q); end if;
  if not found then return jsonb_build_object('result', 'notfound'); end if;
  if other.user_id = me then return jsonb_build_object('result', 'self'); end if;
  a := least(me, other.user_id);
  b := greatest(me, other.user_id);
  select * into f from public.nebelakten_friends where user_a = a and user_b = b for update;
  if found then
    if f.status = 'accepted' then return jsonb_build_object('result', 'already', 'name', other.display_name); end if;
    if f.requested_by = me then return jsonb_build_object('result', 'pending', 'name', other.display_name); end if;
    update public.nebelakten_friends set status = 'accepted', accepted_at = now() where user_a = a and user_b = b;
    return jsonb_build_object('result', 'accepted', 'name', other.display_name);
  end if;
  if (select count(*) from public.nebelakten_friends where requested_by = me and status = 'pending') >= 30 then
    return jsonb_build_object('result', 'limit');
  end if;
  insert into public.nebelakten_friends (user_a, user_b, requested_by) values (a, b, me);
  return jsonb_build_object('result', 'sent', 'name', other.display_name);
end;
$$;

-- Anfrage annehmen (true) oder ablehnen (false). Nur die angefragte Seite.
create or replace function public.nebelakten_answer_friend(p_other uuid, p_accept boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  a uuid := least(me, p_other);
  b uuid := greatest(me, p_other);
begin
  if me is null or not public.nebelakten_not_anon() then raise exception 'not allowed'; end if;
  if p_accept then
    update public.nebelakten_friends set status = 'accepted', accepted_at = now()
      where user_a = a and user_b = b and status = 'pending' and requested_by <> me;
  else
    delete from public.nebelakten_friends where user_a = a and user_b = b and status = 'pending' and requested_by <> me;
  end if;
  return found;
end;
$$;

-- Freundesliste mit Anfragen. Online-Status (last_seen, activity) nur von bestätigten Freunden.
create or replace function public.nebelakten_friend_list()
returns table (user_id uuid, display_name text, friend_code text, status text, incoming boolean, last_seen timestamptz, activity text)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.display_name,
         case when f.status = 'accepted' then p.friend_code end,
         f.status, f.requested_by <> (select auth.uid()),
         case when f.status = 'accepted' then p.last_seen end,
         case when f.status = 'accepted' then p.activity else '' end
  from public.nebelakten_friends f
  join public.nebelakten_profiles p
    on p.user_id = case when f.user_a = (select auth.uid()) then f.user_b else f.user_a end
  where (select auth.uid()) in (f.user_a, f.user_b);
$$;

-- Lebenszeichen alle ~30 s: setzt last_seen/activity, räumt abgelaufene Einladungen weg und liefert offene
-- Einladungen an mich (mit Namen des Absenders).
create or replace function public.nebelakten_ping(p_activity text)
returns table (from_user uuid, display_name text, room_code text, created_at timestamptz, expires_at timestamptz)
language plpgsql security invoker set search_path = '' as $$
#variable_conflict use_column
declare
  me uuid := (select auth.uid());
begin
  if me is null then return; end if;
  update public.nebelakten_profiles set last_seen = now(),
    activity = case when p_activity in ('', 'menu', 'spiel', 'raum', 'koop') then p_activity else '' end
    where public.nebelakten_profiles.user_id = me;
  delete from public.nebelakten_invites i where i.expires_at < now() and me in (i.from_user, i.to_user);
  return query
    select i.from_user, p.display_name, i.room_code, i.created_at, i.expires_at
    from public.nebelakten_invites i
    join public.nebelakten_profiles p on p.user_id = i.from_user
    where i.to_user = me and i.expires_at > now()
    order by i.created_at desc;
end;
$$;

revoke all on function public.nebelakten_new_code() from public, anon;
revoke all on function public.nebelakten_invites_stamp() from public, anon, authenticated;
revoke all on function public.nebelakten_is_friend(uuid) from public, anon;
revoke all on function public.nebelakten_not_anon() from public, anon;
revoke all on function public.nebelakten_ensure_profile(text) from public, anon;
revoke all on function public.nebelakten_add_friend(text) from public, anon;
revoke all on function public.nebelakten_answer_friend(uuid, boolean) from public, anon;
revoke all on function public.nebelakten_friend_list() from public, anon;
revoke all on function public.nebelakten_ping(text) from public, anon;
grant execute on function public.nebelakten_new_code() to authenticated;
grant execute on function public.nebelakten_is_friend(uuid) to authenticated;
grant execute on function public.nebelakten_not_anon() to authenticated;
grant execute on function public.nebelakten_ensure_profile(text) to authenticated;
grant execute on function public.nebelakten_add_friend(text) to authenticated;
grant execute on function public.nebelakten_answer_friend(uuid, boolean) to authenticated;
grant execute on function public.nebelakten_friend_list() to authenticated;
grant execute on function public.nebelakten_ping(text) to authenticated;

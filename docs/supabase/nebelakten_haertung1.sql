-- Nebelakten: Härtung Teil 1 (Supabase-Projekt Diceduel, Migration "nebelakten_haertung1", 2026-12-01).
-- Schließt aus docs/qa/sicherheit.md Nr. 09 und 10 sowie docs/qa/sicherheit2.md Nr. 03 und 04.
-- Der Client braucht keine Änderung: Upsert-Spalten, Ping, Einladung und Freundes-RPC bleiben gleich.
begin;

-- (1) Einladungen (sicherheit Nr. 09): Empfänger sieht eine Einladung nur innerhalb der 10 Minuten
--     und nur, solange die Freundschaft besteht. Der Absender sieht seine eigenen weiter (Upsert/Aufräumen).
alter policy nebelakten_invites_select on public.nebelakten_invites
  using (
    from_user = (select auth.uid())
    or (to_user = (select auth.uid())
        and expires_at > now()
        and public.nebelakten_is_friend(from_user))
  );

-- (2) Online-Anzeige (sicherheit2 Nr. 04): last_seen setzt immer die Datenbank selbst.
--     Ein Konto kann sich so nicht mehr „für immer online“ stempeln.
create or replace function public.nebelakten_praesenz_stempeln()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.last_seen := statement_timestamp();
  return new;
end;
$$;
revoke all on function public.nebelakten_praesenz_stempeln() from public, anon, authenticated;
drop trigger if exists nebelakten_presence_stamp on public.nebelakten_profiles;
create trigger nebelakten_presence_stamp before update of last_seen on public.nebelakten_profiles
  for each row execute function public.nebelakten_praesenz_stempeln();

-- (3) Cloud-Spielstände (sicherheit Nr. 10): angemeldete Konten dürfen nur noch die Spalten schreiben,
--     die das Spiel beim Hochladen sendet. Sicherung (prev_*) und Serverzeit (updated_at) setzen nur die Trigger.
--     TRUNCATE/TRIGGER/REFERENCES entfallen.
revoke all privileges on table public.nebelakten_saves from public, anon, authenticated;
grant select, delete on table public.nebelakten_saves to authenticated;
grant insert (user_id, slot, payload, save_rev, client_saved_at, device_id),
      update (user_id, slot, payload, save_rev, client_saved_at, device_id)
  on table public.nebelakten_saves to authenticated;

-- (4) Gleichzeitige Freundesanfragen (sicherheit2 Nr. 03): pro Absender eine Transaktionssperre,
--     damit zwei parallele Anfragen das Limit von 30 offenen Anfragen nicht gemeinsam überschreiten.
--     Funktion sonst unverändert.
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
  perform pg_advisory_xact_lock(hashtextextended('nebelakten_add_friend:' || me::text, 0));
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

commit;

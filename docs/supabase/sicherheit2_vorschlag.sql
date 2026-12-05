-- ENTWURF für die Betreiber. Im Audit wurde kein SQL ausgeführt.
-- Setzt nebelakten_freunde.sql und nebelakten_playtest.sql voraus.
-- 30 offene ausgehende Freundesanfragen entsprechen dem vorhandenen RPC-Limit.
-- 500 Notizen je Konto sind ein Vorschlag für das Cloud-Archiv, angelehnt an
-- PT_MAX_NOTIZEN im Browser. Vor Freigabe mit Testern den Aufbewahrungsbedarf
-- klären. Vorhandene Notizen bleiben erhalten. Über der Grenze sind nur neue
-- Einträge gesperrt. Duplikate (ON CONFLICT DO NOTHING) belegen keinen Platz.
begin;

-- Pro Konto eine interne Sperrzeile. Das UPDATE lässt parallele Schreiber auf
-- dieselbe Zeile warten. Bei Snapshot-Isolation kann der zweite Schreiber einen
-- Serialisierungsfehler erhalten. Er darf die Obergrenze nicht überschreiten.
create table public.nebelakten_kontingentsperren (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.nebelakten_kontingentsperren enable row level security;
revoke all on public.nebelakten_kontingentsperren from public, anon, authenticated;

create index nebelakten_pending_by_requester on public.nebelakten_friends (requested_by)
  where status = 'pending';

create function public.nebelakten_kontingent_pruefen()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  konto uuid;
begin
  if tg_table_name = 'nebelakten_friends' then
    konto := new.requested_by;
  else
    konto := new.user_id;
  end if;
  insert into public.nebelakten_kontingentsperren (user_id) values (konto)
    on conflict (user_id) do update set user_id = excluded.user_id;

  -- AFTER INSERT sieht alle eingefügten Zeilen desselben Auftrags. Existiert
  -- Eintrag 31 bzw. 501, wird der gesamte INSERT einschließlich Sperrzeile
  -- zurückgerollt. Ein Wiederholungs-Upload bestehender Notizen löst nichts aus.
  if tg_table_name = 'nebelakten_friends' then
    if exists (select 1 from public.nebelakten_friends
               where requested_by = konto and status = 'pending'
               offset 30) then
      raise exception using errcode = 'PNA30', message = 'pending friend request quota';
    end if;
  elsif exists (select 1 from public.nebelakten_playtest_notes where user_id = konto
                offset 500) then
    raise exception using errcode = '23514', message = 'playtest note quota';
  end if;
  return null;
end;
$$;
revoke all on function public.nebelakten_kontingent_pruefen() from public, anon, authenticated;

create trigger nebelakten_friends_quota after insert on public.nebelakten_friends
  for each row when (new.status = 'pending') execute function public.nebelakten_kontingent_pruefen();
create trigger nebelakten_playtest_quota after insert on public.nebelakten_playtest_notes
  for each row execute function public.nebelakten_kontingent_pruefen();

-- Der bestehende Ping ist SECURITY INVOKER. Sein UPDATE darf weiter laufen.
-- Die Datenbank setzt auch bei direkten Updates ihre eigene Zeit ein.
create function public.nebelakten_praesenz_stempeln()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.last_seen := statement_timestamp();
  return new;
end;
$$;
revoke all on function public.nebelakten_praesenz_stempeln() from public, anon, authenticated;
create trigger nebelakten_presence_stamp before update of last_seen on public.nebelakten_profiles
  for each row execute function public.nebelakten_praesenz_stempeln();

commit;

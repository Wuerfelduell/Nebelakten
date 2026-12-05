-- Vorschlag zur manuellen Prüfung für die bestehenden Tabellen der Nebelakten.
-- Versand und erneuter Versand verwenden weiterhin denselben Upsert auf (from_user, to_user).
begin;

-- Der Absender sieht auch seinen abgelaufenen Eintrag (Upsert und Bereinigung).
-- Empfänger erhalten Raumcodes nur innerhalb der Frist und während der Freundschaft.
alter policy nebelakten_invites_select on public.nebelakten_invites
  using (
    from_user = (select auth.uid())
    or (to_user = (select auth.uid())
        and expires_at > now()
        and public.nebelakten_is_friend(from_user))
  );

-- Die Ausweichkopie und Serverzeit dürfen ausschließlich die vorhandenen Trigger setzen.
-- PostgREST fügt beim Upsert auch die beiden Konfliktspalten der UPDATE-Liste hinzu.
revoke all privileges on table public.nebelakten_saves from public, anon, authenticated;
grant select, delete on table public.nebelakten_saves to authenticated;
grant insert (user_id, slot, payload, save_rev, client_saved_at, device_id),
      update (user_id, slot, payload, save_rev, client_saved_at, device_id)
  on table public.nebelakten_saves to authenticated;

commit;

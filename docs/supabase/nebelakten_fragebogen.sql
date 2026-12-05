-- Nebelakten: Playtest-Fragebogen (Seite public/fragebogen.html, Supabase-Projekt Diceduel, 03.12.2026).
-- Tester füllen den Bogen ohne Konto aus (Rolle anon). Sie dürfen NUR einfügen, nichts lesen, ändern oder löschen.
-- Lesen: Supabase-Dashboard → Table Editor → nebelakten_fragebogen (dort gilt RLS nicht), oder SQL:
--   select created_at, name, kapitel, pfad, spannung, weiterspielen, freund, blocker, verwirrung
--   from public.nebelakten_fragebogen order by created_at desc;
-- Schutz gegen Fluten: höchstens 300 Bögen insgesamt und 20 je Stunde (Trigger), Längen begrenzt.

create table public.nebelakten_fragebogen (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text check (char_length(name) <= 60),
  kapitel text not null check (kapitel in ('einstieg', 'k1', 'k2', 'k3')),
  pfad text check (char_length(pfad) <= 60),
  modus text check (modus in ('solo', 'koop_lokal', 'koop_online')),
  spielzeit text check (char_length(spielzeit) <= 40),
  einstieg_verstanden smallint check (einstieg_verstanden between 1 and 5),
  einstieg_30min text check (char_length(einstieg_30min) <= 2000),
  blocker text check (char_length(blocker) <= 2000),
  verwirrung text check (char_length(verwirrung) <= 2000),
  spannung smallint check (spannung between 1 and 5),
  gepackt text check (char_length(gepackt) <= 2000),
  kaempfe text check (kaempfe in ('leicht', 'passend', 'schwer')),
  kampf_welcher text check (char_length(kampf_welcher) <= 300),
  genervt text check (char_length(genervt) <= 2000),
  weiterspielen smallint check (weiterspielen between 1 and 5),
  freund smallint check (freund between 1 and 5),
  freund_warum text check (char_length(freund_warum) <= 1000),
  freitext text check (char_length(freitext) <= 4000),
  screenshot text check (screenshot is null or (char_length(screenshot) < 400000 and screenshot like 'data:image/jpeg;base64,%')),
  geraet text check (char_length(geraet) <= 200)
);
create index nebelakten_fragebogen_created on public.nebelakten_fragebogen (created_at desc);

alter table public.nebelakten_fragebogen enable row level security;
create policy nebelakten_fragebogen_insert on public.nebelakten_fragebogen for insert to anon, authenticated with check (true);

revoke all on public.nebelakten_fragebogen from anon, authenticated;
grant insert (name, kapitel, pfad, modus, spielzeit, einstieg_verstanden, einstieg_30min, blocker, verwirrung, spannung,
  gepackt, kaempfe, kampf_welcher, genervt, weiterspielen, freund, freund_warum, freitext, screenshot, geraet)
  on public.nebelakten_fragebogen to anon, authenticated;

create or replace function public.nebelakten_fragebogen_grenze() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.nebelakten_fragebogen) >= 300 then
    raise exception 'fragebogen_voll' using errcode = 'P0001';
  end if;
  if (select count(*) from public.nebelakten_fragebogen where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'fragebogen_zu_viele' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.nebelakten_fragebogen_grenze() from public, anon, authenticated;
create trigger nebelakten_fragebogen_grenze before insert on public.nebelakten_fragebogen
  for each row execute function public.nebelakten_fragebogen_grenze();

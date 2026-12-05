# Freunde & Koop-Einladungen

Mit Konto (siehe `konto-cloud.md`) hat jeder Spieler einen **Anzeigenamen** und einen **Freundescode** (6 Zeichen, ohne I/O/0/1).
Ohne Konto bleibt alles wie bisher: Online beitreten mit dem 5-stelligen Raumcode.

- **Freunde** (Hauptmenü → Zu zweit spielen → Freunde, oder Konto & Cloud → Freunde): Anzeigename ändern, Freund per
  genauem Namen oder Freundescode hinzufügen, Anfragen annehmen/ablehnen, Freunde entfernen, gesendete Anfragen zurückziehen.
  Die Liste zeigt, wer online ist (grüner Punkt) und was er gerade tut (Hauptmenü, spielt, hat einen Raum offen, spielt zu zweit).
- **Einladen** (im Spiel: Esc → Online zu zweit → Freunde einladen): öffnet den Raum, falls er noch zu ist, und schickt dem
  Freund eine Einladung mit dem Raumcode. Sie gilt 10 Minuten. Raum schließen zieht offene Einladungen zurück.
- **Einladung annehmen**: Der Freund sieht sie oben im Hauptmenü (auch in „Zu zweit spielen“ und „Online beitreten“).
  „Annehmen“ tritt dem Raum direkt bei, kein Abtippen. Wer gerade selbst spielt, bekommt einen Hinweis und nimmt im Hauptmenü an.

## Technik

- Datenbank (Supabase *Diceduel*): `docs/supabase/nebelakten_freunde.sql`, Tabellen `nebelakten_profiles`,
  `nebelakten_friends` (ein Eintrag je Paar), `nebelakten_invites`, dazu Funktionen `nebelakten_ensure_profile`,
  `nebelakten_add_friend`, `nebelakten_answer_friend`, `nebelakten_friend_list`, `nebelakten_ping`.
- Row-Level-Security: Profile sieht man nur von sich und bestätigten Freunden; Fremde findet nur `nebelakten_add_friend`
  über den genauen Namen oder Code (keine Suche, keine Liste). Online-Status nur für bestätigte Freunde. Einladungen nur an
  bestätigte Freunde, Zeiten setzt der Server. Anonyme Konten dürfen nichts anlegen.
- Lebenszeichen: angemeldet alle 30 s `nebelakten_ping` (setzt `last_seen`/`activity`, holt Einladungen). Online = in den
  letzten 150 s gemeldet.
- Code: `src/net/Freunde.js` (Aufrufe), `src/core/Freunde.js` (Logik, Tests `tests/freunde.test.js`),
  `src/ui/FreundeUi.js` (Ansichten), `ui.friends` in `src/main.js`.

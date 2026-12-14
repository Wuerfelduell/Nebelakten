# Konto & Cloud-Speicher

Hauptmenü → **Konto & Cloud**: anmelden mit E-Mail und Passwort, dann liegen die drei Speicherplätze zusätzlich online.
Ohne Konto ändert sich nichts, alles bleibt im Browser.

- **Konto erstellen**: Supabase schickt eine Bestätigungsmail. Nach dem Klick auf den Link hier anmelden.
  Dasselbe Konto gilt für Würfelduell (gleiches Supabase-Projekt *Diceduel*), ein vorhandenes Würfelduell-Konto geht sofort.
- **Passwort vergessen**: Mail mit Link; zurück im Spiel öffnet sich das Feld fürs neue Passwort.
- **Abgleich**: beim Start (wenn angemeldet), beim Anmelden, mit „Jetzt abgleichen“, beim Spielen alle zwei Minuten
  (nur der aktive Platz, nur hochladen), wenn der Tab in den Hintergrund geht und bei „Zum Hauptmenü“.
- **Konflikte**: Jeder Stand trägt `savedAt`. Der neuere gewinnt. Ist die Cloud neuer, wird der lokale Stand vorher zur
  lokalen Sicherung (Spielstände → Sicherungen). Ist der lokale neuer, hebt die Cloud ihren alten Stand als
  **Cloud-Sicherung** auf (`prev_payload`), im Konto-Menü per „Cloud-Sicherung laden“ zurückholbar.
  Stände aus einer neueren Spielversion werden nicht heruntergeladen.
- **Erstes Konto auf einem Gerät** (frische Steam-Fassung, neuer Browser): Liegt im selben Platz lokal ein Stand, der noch
  nie mit einem Konto verknüpft war, und in der Cloud ebenfalls einer, gewinnt die Cloud unabhängig von der Uhrzeit
  (`erstVerknuepft` in `runSync`). Der lokale Stand wird lokale Sicherung. Sonst schöbe ein eben begonnenes neues Spiel
  die mitgebrachte Welt nur in die Cloud-Sicherung, und das nächste Hochladen beim Spielen überschriebe auch die.
- **Steam-Fassung**: Mail-Links führen auf die Browserfassung (`Cloud.redirectUrl`), weil `app://nebelakten` aus einer
  Mail nicht zu öffnen ist.
- **Löschen** eines Platzes löscht ihn auch in der Cloud (wenn angemeldet).

## Technik

- `src/net/Cloud.js`: Supabase Auth (Sitzung im localStorage unter `nebelakten-konto`), Tabelle `public.nebelakten_saves`.
  supabase-js lädt erst, wenn eine Sitzung gespeichert ist oder das Konto-Menü geöffnet wird.
- `src/core/CloudSync.js`: Abgleichregeln (reine Logik, Tests in `tests/cloud_sync.test.js`).
- `src/ui/KontoUi.js`: Ansicht im Hauptmenü.
- Tabelle + Row-Level-Security: `docs/supabase/nebelakten_saves.sql` (jedes Konto nur eigene Zeilen, anonyme Konten
  dürfen nicht schreiben, ein Trigger schiebt den alten Stand nach `prev_payload`).

## Grenzen

- Kostenloser Supabase-Mailversand: nur wenige Mails pro Stunde (Bestätigung, Passwort vergessen).
- Der Link in der Bestätigungsmail führt auf die Seite, die im Supabase-Dashboard als *Site URL* eingetragen ist, falls
  die Spieladresse dort nicht unter *Redirect URLs* steht. Das Konto ist trotzdem bestätigt; danach im Spiel anmelden.
  Für eine direkte Rückkehr ins Spiel `https://wuerfelduell.github.io/Nebelakten/` unter Authentication → URL Configuration →
  Redirect URLs eintragen.
- Uhrzeiten kommen vom jeweiligen Gerät. Geht eine Geräteuhr stark falsch, kann der falsche Stand als „neuer“ gelten;
  der andere bleibt dann aber als Sicherung erhalten.

## Gemeinsamer Browser, mehrere Konten (01.12.2026)

Das Gerät merkt sich je Platz, mit welchem Konto er zuletzt abgeglichen wurde (`nebelakten_slot_konto`), und welches
Konto zuletzt auf dem Gerät abgeglichen hat (`nebelakten_cloud_konto`, siehe `src/core/SlotKonto.js`).
Meldet sich ein anderes Konto an, bleiben Plätze mit der Welt des ersten Kontos unangetastet: kein Hochladen, kein
Überschreiben. Im Konto-Menü steht dann „Welt eines anderen Kontos“ mit dem Knopf **Diesem Konto zuordnen**.
Leere Plätze laden den Cloud-Stand des angemeldeten Kontos ganz normal. Offline gespielte Plätze übernimmt das erste
Konto auf dem Gerät automatisch (wie bisher).

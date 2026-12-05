# Checkliste für Seb

Stand 01.12.2026 (EA-Plan Woche 2). Gespielt wird **von vorne**: Spielstand-Dateien lassen sich nicht mehr ein- oder ausspielen (PR #869). Darum testet diese Runde vor allem den **Einstieg und Kapitel 1**, und die wichtigste Frage ist: **Wer spielt nach Fall 1 freiwillig weiter?**

## Eine Woche vorher

- [ ] **5–8 Tester** festlegen, davon möglichst viele völlige Neulinge (sie sind das Wichtigste). Wer das Spiel schon kennt, eignet sich eher für den Querschnitt (Koop, Handy, Gamepad, siehe [testszenarien.md](testszenarien.md)).
- [ ] **Einstiege verteilen (A/B):** Tester der Reihe nach abwechselnd auf die zwei Links legen und die Liste unten ausfüllen. Den Testern nicht sagen, dass es zwei Varianten gibt.

  | Variante | Link |
  | --- | --- |
  | **A: Fall zuerst** (neu) | https://wuerfelduell.github.io/Nebelakten/?playtest=1&einstieg=fall |
  | **B: Training zuerst** (alt) | https://wuerfelduell.github.io/Nebelakten/?playtest=1&einstieg=training |

  | Tester | Variante | Gerät | Konto (Notizen hochladen)? |
  | --- | --- | --- | --- |
  | 1 | A | | |
  | 2 | B | | |
  | 3 | A | | |
  | 4 | B | | |
  | 5 | A | | |
  | 6 | B | | |
  | 7 | A | | |
  | 8 | B | | |

- [ ] Einladung verschicken: Vorlage in [einladung.md](einladung.md) (DE und EN), mit dem passenden Link je Tester. Anhang oder Link: [anleitung-tester.md](anleitung-tester.md) und [fragebogen.md](fragebogen.md).
- [ ] Termin und Dauer absprechen (rund 60 Minuten reichen, der erste Fall dauert 30–45). Kanal für die Paket-Dateien festlegen (Mail, Messenger, geteilter Ordner).
- [x] Supabase-Tabelle für Notizen samt Grenze 500 je Konto ist angelegt (geprüft 01.12.: Tabelle, 3 Regeln, Grenz-Trigger; Probe-Eintrag als angemeldeter Nutzer klappt).

## Am Tag davor

- [ ] Prüfen, dass GitHub Pages den neuesten Stand ausliefert (Actions grün, Spiel unter https://wuerfelduell.github.io/Nebelakten/ lädt).
- [ ] Beide Links selbst einmal in einem **eigenen Browserprofil** öffnen: A startet bei Marlowe ohne Kampf, B mit Holts „Übung 1/6“. Der Hinweis „Playtest-Modus an“ erscheint, oben rechts steht **N Notiz**.
- [ ] Probedurchlauf: eine Notiz schreiben, Esc → Hilfe → **Playtest-Paket exportieren**, Datei öffnen, unter `zusammenfassung.einstieg` steht die Variante.
- [ ] Mit Konto: Notiz „Speichern und hochladen“, danach im Supabase-SQL-Editor nachsehen (Abfrage unten), ob sie ankommt.
- [ ] Danach auf dem eigenen Gerät Notizen und Kampfprotokoll leeren (N → Alle Notizen → Alle löschen; Esc → Fortschritt → Statistik → Leeren) oder mit `?playtest=0` ausschalten, damit Testdaten nicht mit deinen eigenen gemischt werden. Achtung: Der Link merkt sich die Variante pro Browser. Für deinen eigenen Spielstand danach `?einstieg=fall` öffnen.

## Am Testtag

- [ ] Bei Tests vor Ort: zuschauen, **nicht helfen** (außer bei echtem Stillstand nach ca. 5 Minuten). Jede Stelle, an der du helfen musstest, selbst notieren: das ist der wertvollste Befund.
- [ ] Laut-Denken bitten: „Sag, was du gerade denkst und suchst.“
- [ ] Nach Fall 1 **nicht** zum Weiterspielen auffordern. Ob jemand von selbst weitermacht, ist die Messung.
- [ ] Am Ende: Tester exportiert das Playtest-Paket und füllt den Fragebogen aus, solange alles frisch ist.

## Danach: einsammeln

- [ ] Je Tester: Playtest-Paket (`nebelakten-playtest-….json`) und Fragebogen in einen Ordner je Tester legen.
- [ ] Prüfen, dass jedes Paket Notizen **und** Kämpfe enthält (oben im JSON steht `zusammenfassung`). Ein leeres Kampfprotokoll heißt meist: privates Fenster oder gelöschte Browserdaten.

## Auswerten

- [ ] **A/B: Wer hat nach Fall 1 weitergespielt?** Im Paket unter `zusammenfassung.einstieg`: `variante` (fall/training), `marken` (Spielzeit in Sekunden bis Marlowe, Laterne, Training, Fall 1, Bericht, Fall 2) und `fall2Begonnen`. Fehlt `fall2`, obwohl `fall1` da ist, hat der Tester nach Fall 1 aufgehört. Je Variante zählen. Bei 5–8 Testern ist das ein Hinweis, kein Beweis: die Fragebögen („Hast du nach dem ersten Fall weitergespielt? Warum?“) gehören dazu.
- [ ] **Notizen nach Blocker / Verwirrung / Nice-to-have sortieren.** Tester schreiben „Blocker:“, „Verwirrt:“, „Wäre schön:“ an den Anfang. Blocker zuerst (Woche 3: nur Blocker fixen), Verwirrung zählen (was mehrere unabhängig melden, zuerst), Nice-to-have sammeln, nicht sofort bauen.
- [ ] **Kampfprotokoll gegen die Simulation:** `node tools/sim/protokoll_vergleich.mjs nebelakten-playtest-….json --md bericht.md` (liest das Paket direkt, Einzelheiten in `docs/balance/kampfprotokoll.md`).
- [ ] **Balance vorsichtig:** Ein Kampf, den ein Tester „unschaffbar“ fand, ist allein noch kein Grund zum Abschwächen. Erst prüfen, mit welcher Ausrüstung, Gestalt und Schwierigkeit er gespielt hat (steht in jeder Notiz und im Protokoll), und immer die folgenden Gegner mitbetrachten.
- [ ] Ergebnisse in Aufgaben aufteilen: Blocker, Orientierung/Text, Balance, Ideen. Danke an die Tester schicken.

### Hochgeladene Notizen in Supabase lesen

Supabase → SQL Editor (läuft als Besitzer, sieht alle Konten). Jede Notiz trägt seit 01.12. auch die Einstieg-Variante und die Marken im `kontext`.

```sql
-- Alle Notizen seit Testbeginn, neueste zuerst
select created_at, kategorie, text,
       kontext->>'ort' as ort, kontext->>'kapitel' as kapitel,
       kontext->'einstieg'->>'variante' as variante
from public.nebelakten_playtest_notes
where created_at >= '2026-12-07'
order by created_at desc;

-- A/B je Konto: Variante, Fall 1 gelöst?, Fall 2 begonnen? (Stand der letzten Notiz des Kontos)
select distinct on (user_id)
       user_id, kontext->'einstieg'->>'variante' as variante,
       kontext->'einstieg'->'marken' ? 'fall1' as fall1,
       (kontext->'einstieg'->>'fall2Begonnen')::boolean as fall2,
       created_at as letzte_notiz
from public.nebelakten_playtest_notes
where created_at >= '2026-12-07' and kontext ? 'einstieg'
order by user_id, created_at desc;
```

Datum `2026-12-07` auf den echten Testbeginn setzen.

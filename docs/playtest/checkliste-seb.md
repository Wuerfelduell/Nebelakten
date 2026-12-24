# Checkliste für Seb

Stand 22.12.2026 (EA-Plan Woche 2/3). Die erste Runde mit Fremden läuft seit 07.12. Getestet wird der **Early-Access-Umfang K1–K3 und der Übergang nach K4**. Gespielt wird **von vorne**: Spielstand-Dateien lassen sich nicht mehr ein- oder ausspielen (PR #869). Pflicht ist Fall 1, alles danach freiwillig. Erfolg heißt: **Fremde kommen ohne Hilfe durch K1–K3, und das Ende wirkt bewusst.** Weiter gemessen wird auch: **Wer spielt nach Fall 1 freiwillig weiter?**

## Neu seit der letzten Runde (Stand 22.12.)

Was sich seit dem Paket vom 16.12. für Tester sichtbar geändert hat. Wer schon früher angefangen hat, sieht das mitten im Spiel (alte Spielstände laden weiter).

- **Online zu zweit: Der Host muss den Beitritt annehmen** (PR #495, #498). Gast tippt den Code ein und wartet („Raum gefunden. Warte, bis der Host deinen Beitritt annimmt …“), der Host bekommt einen Hinweis und nimmt unter Esc → Online zu zweit → **Beitritt annehmen** an. Nach Ablehnen gilt ein neuer Code. Im Kampf, in Gesprächen und Szenen wartet die Frage. Schritte für Tester: Abschnitt 7 der Anleitung. **Vorerst nur direkte Verbindung**, siehe [Online-Koop: Umleitung einrichten](#online-koop-umleitung-einrichten).
- **Wegweiser für Neulinge** in ganz K1 (Fall 1–9), Wexmoor und K3 bis zu Starling nachgeschärft (PR #460, #475, #479, #499, #501, #502). Notizen „wusste nicht wohin“ jetzt besonders ernst nehmen: Dort hat der Wegweiser noch eine Lücke.
- **EA-Ende:** Der Hinweis „Hier endet der Early-Access-Inhalt“ kommt als Zettel, der Erfolgs-Banner verdeckt die Karte nicht mehr, eigene Koop-Karte (PR #473). **K4-Einstieg:** Klammer empfängt dich an der Aufschlagstelle mit Starlings Spur und schickt dich zu Vera, Marlowe nennt das Kapitelziel (PR #478).
- **Kein Speichern in der Ankunftsszene** der Kapitelübergänge (PR #480); Schwierigkeitswahl startet sicher auf **Normal** (PR #469).
- **Lexikon** erklärt die Folgen einer Niederlage und Kämpfe ohne Flucht (PR #477). **Schlaf und Nerven**, eine Geldquelle an der Landstraße, verfallende Wexmoor-Fährten (PR #489). Nebenaufträge, deren Abgabe nach einem Fall- oder Kapitelende verschwindet, enden jetzt ehrlich als gescheitert statt offen zu hängen (PR #493).
- **Gespräche** zeigen höchstens 9 Antworten je Ebene (PR #358), Kernszenen verraten den zweiten Schluss nicht mehr vorab (PR #434).
- **Grafik:** viele K1–K3-Figuren, Eliten, Bosse und Requisiten neu (Pakete PK–PX), neue Kettlegate-Musik und Titelmusik.

### Davor (Paket 16.12.)

- **Härte gewollt** (Seb 08.12.): Gegner deutlich gefährlicher, kein Schadensdeckel mehr. Notizen „zu schwer“ erst gegen Ausrüstung und Schwierigkeit prüfen, nicht sofort abschwächen.
- **Albtraum** löscht bei einer Niederlage den Spielstand (Grad fest ab Spielstart). Tester darum ausdrücklich auf Normal lassen (steht in der Anleitung).
- **Spieltag 10 Minuten** (5 Tag + 5 Nacht), Schlafen einmal je Nacht.
- **Pfad früher erklärt** (Marlowe-Frage zu Pfaden und Tränken, Lexikon früher frei), **Wetter standardmäßig sparsam** (Befunde Koby/Redleng, PR #229/#230).
- **Lösen fühlt sich belohnender an:** Stempel „Spur bestätigt“, Aktenstempel GELÖST, Marlowe-Karte (PR #235). **Hinweis-Netz:** zweite Spuren, offene Befunde mit Label „Offen“ (PR #238).
- **Wegweiser:** keine Sackgasse mehr in Fall 8 und beim Brenngeld-Auftrag, nach dem Bericht zum Showdown statt zu Marlowe, Geistsicht-Hinweis im Ballsaal, Pegelpfahl hält den Marker nicht mehr fest (PR #293, #330, #338, #354).
- **Bosse:** neue Auftritte und Zwischenbilder für alle K1–K3-Bosse, Bosse heilen sich bei der Verwandlung (PR #336), alle Kampffiguren in einheitlicher Größe und auf ihren Füßen.
- **K2-Ende:** Wexmoor liegt im Binnenland, das alte Meer-Ende heißt jetzt „Hinaus aufs Moor“ (PR #348). Kapitel 3 heißt auf den K2-Endkarten nicht mehr „Bonusakte“ (PR #344).
- **Gespräche:** lange Antwortlisten scrollen statt oben aus dem Bild zu laufen (PR #353), „Etwas schenken“ nur, wenn ein Geschenk noch wirkt (PR #351). Bei **Zunder** stehen die Fragen zur Stadt (Wexmoor, Leuchtturm, Grauspäher, Steckbrief, Einzelgänger) jetzt in einem Unterpunkt „Ich hab ein paar Fragen zu Wexmoor“.

#### Noch davor (Paket 06.12.)

- Begriffe: **Pfadgänger** / EN *Pathwalker* (statt Beyonder), **Pfadgestalt** / EN *Path Form*, **Erzengel** / EN *Archangel* (PR #77).
- Starling ist in Dunscar auch in Menschenform **kein Okkulter** mehr.
- Dunscar: neue Nebenaufgabe **„Lohntüten ohne Namen“** (Witwe Ilse Kerb am Arbeiterbogen), ehrlichere Gilden-Hinweise, Starling dort fast unschlagbar (PR #71).
- **EA-Ende:** Nach dem Kampf am Endbahnhof (Sieg oder Niederlage) folgen Sturz, Pfiffs Zettel und die Kapitelende-Karte „Hier endet der Early-Access-Inhalt“. Kapitel 4 startet danach an der Aufschlagstelle in Calderwick.
- Aufstiegs-Wegweiser vor K4 und Marlowe am Verdauungstor in K3 (PR #88), Wegweiser-Sackgassen in Fall 2 behoben (PR #79).
- Fragebogen: eigene Fragen zum Kapitelende (K1–K3) und zum EA-Ende/K4-Einstieg (bei K3).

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
- [ ] Termin und Dauer absprechen: rund 60 Minuten für den Pflichtteil (der erste Fall dauert 30–45), K1–K3 komplett dauert rund 12 bis 20 Stunden, also über mehrere Abende. Kanal für die Paket-Dateien festlegen (Mail, Messenger, geteilter Ordner).
- [ ] Mindestens **zwei Tester bitten, bis zum EA-Ende** zu spielen (am besten jemand, der K1–K3 ohnehin durchspielen will). Sonst sieht das Ende nach K3 niemand Fremdes.
- [ ] Englischsprachigen Testern die [englische Anleitung](anleitung-tester-en.md) und den Fragebogen mit `?lang=en` geben.
- [x] Supabase-Tabelle für Notizen samt Grenze 500 je Konto ist angelegt (geprüft 01.12.: Tabelle, 3 Regeln, Grenz-Trigger; Probe-Eintrag als angemeldeter Nutzer klappt).
- [ ] Wer online zu zweit testen soll: beide mit normalem Internet zu Hause (WLAN oder Kabel, verschiedene Haushalte gehen meist), nicht über Handydaten oder Firmennetz, bis die Umleitung eingerichtet ist (nächster Abschnitt). Dem Host sagen, dass er den Beitritt unter Esc → Online zu zweit annehmen muss.

### Online-Koop: Umleitung einrichten

Seit 22.12. (PR #495) holt das Spiel die Zugänge für die Umleitung (TURN) über die eigene Edge Function `nebelakten-turn`, nicht mehr mit einem Schlüssel im Spielcode. Die Funktion ist angelegt. Bis die Schritte unten erledigt sind, klappt Online-Koop **nur bei direkter Verbindung**: meist auch zwischen zwei Haushalten mit normalem Internet. Hinter Mobilfunk, Hotspot, Firmen- oder Schulnetz kommt eher nach etwa 25 s der Hinweis, dass keine Verbindung zustande kommt.

- [x] Supabase → Edge Functions → Funktion `nebelakten-turn` angelegt (22.12.).
- [ ] SQL `docs/supabase/nebelakten_haertung2.sql` im SQL-Editor einspielen (am Ende steht „ok“).
- [ ] Supabase → Edge Functions → Secrets: `METERED_SECRET_KEY` = Secret Key aus dem Metered-Dashboard (Developers).

Einzelheiten: [docs/online-koop.md](../online-koop.md#umleitung-turn-einrichten).

## Am Tag davor

- [ ] Prüfen, dass GitHub Pages den neuesten Stand ausliefert (Actions grün, Spiel unter https://wuerfelduell.github.io/Nebelakten/ lädt).
- [ ] Beide Links selbst einmal in einem **eigenen Browserprofil** öffnen: A startet bei Marlowe ohne Kampf, B mit Holts „Übung 1/6“. Der Hinweis „Playtest-Modus an“ erscheint, oben rechts steht **N Notiz**.
- [ ] Probedurchlauf: eine Notiz schreiben, Esc → Hilfe → **Playtest-Paket exportieren**, Datei öffnen, unter `zusammenfassung.einstieg` steht die Variante.
- [ ] Online zu zweit mit zwei Geräten: Raum öffnen, Gast tritt bei, beim Host kommt der Hinweis, Esc → Online zu zweit → **Beitritt annehmen**. Beim Gast steht unten rechts „direkt“.
- [ ] Am Handy (quer): Stift oben rechts öffnet die Notiz, Zahnrad → Hilfe → Playtest-Paket exportieren lädt die Datei.
- [ ] Mit Konto (Hauptmenü → Extras → Konto & Cloud): Notiz „Speichern und hochladen“, danach im Supabase-SQL-Editor nachsehen (Abfrage unten), ob sie ankommt.
- [ ] Danach auf dem eigenen Gerät Notizen und Kampfprotokoll leeren (N → Alle Notizen → Alle löschen; Esc → Fortschritt → Statistik → Leeren) oder mit `?playtest=0` ausschalten, damit Testdaten nicht mit deinen eigenen gemischt werden. Achtung: Der Link merkt sich die Variante pro Browser. Für deinen eigenen Spielstand danach `?einstieg=fall` öffnen.

## Am Testtag

- [ ] Bei Tests vor Ort: zuschauen, **nicht helfen** (außer bei echtem Stillstand nach ca. 5 Minuten). Jede Stelle, an der du helfen musstest, selbst notieren: das ist der wertvollste Befund.
- [ ] Laut-Denken bitten: „Sag, was du gerade denkst und suchst.“
- [ ] Nach Fall 1 **nicht** zum Weiterspielen auffordern. Ob jemand von selbst weitermacht, ist die Messung.
- [ ] Am Ende: Tester exportiert das Playtest-Paket und füllt den Fragebogen aus, solange alles frisch ist.
- [ ] Wer bis zum Endbahnhof kommt: Nach der Kapitelende-Karte nicht erklären, was das Ende bedeutet. Ob es ohne Erklärung als bewusstes Ende ankommt, ist die Messung.

## Danach: einsammeln

- [ ] Je Tester: Playtest-Paket (`nebelakten-playtest-….json`) und Fragebogen in einen Ordner je Tester legen.
- [ ] Prüfen, dass jedes Paket Notizen **und** Kämpfe enthält (oben im JSON steht `zusammenfassung`). Ein leeres Kampfprotokoll heißt meist: privates Fenster oder gelöschte Browserdaten.

## Auswerten

- [ ] **A/B: Wer hat nach Fall 1 weitergespielt?** Im Paket unter `zusammenfassung.einstieg`: `variante` (fall/training), `marken` (Spielzeit in Sekunden bis Marlowe, Laterne, Training, Fall 1, Bericht, Fall 2) und `fall2Begonnen`. Fehlt `fall2`, obwohl `fall1` da ist, hat der Tester nach Fall 1 aufgehört. Je Variante zählen. Bei 5–8 Testern ist das ein Hinweis, kein Beweis: die Fragebögen („Hast du nach dem ersten Fall weitergespielt? Warum?“) gehören dazu.
- [ ] **Notizen nach Blocker / Verwirrung / Nice-to-have sortieren.** Tester schreiben „Blocker:“, „Verwirrt:“, „Wäre schön:“ an den Anfang. Blocker zuerst (Woche 3: nur Blocker fixen), Verwirrung zählen (was mehrere unabhängig melden, zuerst), Nice-to-have sammeln, nicht sofort bauen.
- [ ] **EA-Ende und K4-Einstieg:** Fragebögen mit `kapitel = 'k3'` lesen (SQL unten). Wichtig sind „EA-Ende verstanden“, „bewusst“ (1–5) und „Lust K4“ (1–5). Wirkt das Ende bei mehreren abgeschnitten, ist das ein Blocker für W3 (Übergang nach K3 prüfen), keine Nice-to-have-Frage.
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

### Fragebögen: Kapitelende, EA-Ende und K4-Einstieg

Diese Antworten haben keine eigenen Spalten, sie stehen als Zeilen vorn im Feld `freitext` (siehe [README](README.md#online-fragebogen)).

```sql
select created_at, name, kapitel,
       substring(freitext from '\[Kapitelende\][^\n]*') as kapitelende,
       substring(freitext from '\[EA-Ende\][^\n]*') as ea_ende,
       substring(freitext from '\[Übergang K4\][^\n]*') as uebergang_k4
from public.nebelakten_fragebogen
where kapitel <> 'einstieg' and created_at >= '2026-12-07'
order by kapitel, created_at desc;
```

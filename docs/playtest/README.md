# Playtest-Paket

Alles für einen Playtest der Nebelakten in einem Ordner.

Stand 22.12.2026 (EA-Plan Woche 2/3, Neuerungen seit 16.12. in [checkliste-seb.md](checkliste-seb.md#neu-seit-der-letzten-runde-stand-2212), am Spiel vom 22.12. durchgegangen, PC und Handy): Getestet wird der **Early-Access-Umfang, Kapitel 1 bis 3**, und der **Übergang in Kapitel 4**. Gespielt wird **von vorne** (Spielstand-Dateien gibt es seit PR #869 nicht mehr). Pflicht ist nur Fall 1, alles danach ist freiwillig. Die zwei Fragen der Runde:

1. **Kommen Fremde ohne Hilfe durch K1–K3?** (Notizen „Blocker:“ und „Verwirrt:“, Fragebogen je Kapitel)
2. **Wirkt das Ende nach K3 bewusst, und macht der K4-Einstieg Lust auf mehr?** (Fragebogen „Kapitel 3 bis zum Ende“)

Nebenbei läuft weiter der Vergleich der zwei Einstiege (A: Fall zuerst, B: Training zuerst), siehe unten.

Feedback wird nach dem EA-Plan sortiert: **Blocker** (zuerst fixen), **Verwirrung** (fixen, wenn mehrere sie melden), **Nice-to-have** (sammeln, nicht sofort bauen).

| Datei | Für wen | Wozu |
| --- | --- | --- |
| [einladung.md](einladung.md) | Seb | Einladungsnachricht DE und EN zum Kopieren |
| [anleitung-tester.md](anleitung-tester.md) | Tester | Start, Steuerung, Notizen (Blocker / Verwirrt / Wäre schön), Ende von K3, Paket schicken, Online zu zweit (Host nimmt den Beitritt an) |
| [anleitung-tester-en.md](anleitung-tester-en.md) | Tester (EN) | Dieselbe Anleitung auf Englisch |
| **[Online-Fragebogen](https://wuerfelduell.github.io/Nebelakten/fragebogen.html)** | Tester | Nach jedem Kapitel am Handy ausfüllen (2–3 Minuten, Kapitel als Auswahl, Bildschirmfoto möglich; Englisch mit `?lang=en`) |
| [fragebogen.md](fragebogen.md) | Tester | Lange Fassung zum Ausdrucken (10–15 Minuten) |
| [testszenarien.md](testszenarien.md) | Tester und Seb | Was je Kapitel ausprobiert werden soll, worauf achten |
| [checkliste-seb.md](checkliste-seb.md) | Seb | A/B-Verteilung, Ablauf am Testtag, Auswertung (auch SQL für hochgeladene Notizen) |

## Kurz für Tester

1. Den Link von Seb öffnen (`https://wuerfelduell.github.io/Nebelakten/?playtest=1&einstieg=…`; Chrome, Edge oder Firefox am Rechner; Handy geht auch).
2. Neues Spiel, spielen bis Fall 1 gelöst ist, danach nur weiter, wenn du Lust hast (gern bis zum Ende von Kapitel 3 und kurz in Kapitel 4).
3. Wenn dir etwas auffällt: **N** drücken (Handy: Stift oben rechts), zwei Sätze schreiben, Strg+Enter (Handy: Speichern). Wer angemeldet ist (Hauptmenü → Extras → Konto & Cloud), lädt die Notiz gleich hoch.
4. Am Ende: **Esc → Hilfe → Playtest-Paket exportieren** (Handy: Zahnrad oben rechts statt Esc). Die Datei `nebelakten-playtest-….json` an Seb schicken.
5. Nach jedem Kapitel den [Online-Fragebogen](https://wuerfelduell.github.io/Nebelakten/fragebogen.html) ausfüllen (Link mit Kapitel vorgewählt: `?kapitel=einstieg`, `k1`, `k2`, `k3`; Englisch: `&lang=en`).

## Der Playtest-Modus im Spiel

Der Link mit `?playtest=1` schaltet den Playtest-Modus auf diesem Gerät ein (bleibt an, bis `?playtest=0` oder Esc → Hilfe → Playtest-Modus: aus). Er ändert **keine Spielwerte**, sondern nur:

- Der Notiz-Knopf (**N Notiz**) steht auch am Rechner oben rechts im Bild.
- Nach Niederlagen und Rückzügen, und nach gewonnenen Boss- oder Elitekämpfen (höchstens alle 5 Minuten), steht unter dem Kampfergebnis eine kurze Erinnerung an eine Notiz.
- Beim ersten Betreten der Welt erscheint ein Hinweis, dass der Modus an ist.
- Mit Konto (Hauptmenü → Extras → Konto & Cloud) gehen Notizen direkt in die Supabase-Tabelle `nebelakten_playtest_notes` (höchstens 500 je Konto). Jede Notiz trägt auch die Einstieg-Variante und die Marken (`kontext.einstieg`).
- **Playtest-Paket exportieren** (Esc → Hilfe, oder in der Notizliste) legt eine einzige Datei an mit: allen Notizen (mit Ort, Kapitel, Pfad, Sequenz, Schwierigkeit, letztem Kampf und kleinem Bildschirmfoto), dem Kampfprotokoll aller Kämpfe auf diesem Gerät, der Statistik des laufenden Spielstands und einer Zusammenfassung.

Notizen und Paket gibt es nur beim Host: Ein Online-Gast kann keine Notiz schreiben (seine Taste N kommt beim Host nicht an).

Das Kampfprotokoll läuft immer mit, auch ohne Playtest-Modus. Die Einzel-Exporte (Notizen als Markdown/JSON, Kampfprotokoll unter Esc → Fortschritt → Statistik) gibt es weiterhin.

## Online zu zweit im Playtest

Seit 22.12. (PR #495, #498) muss der **Host jeden neuen Gast annehmen**: Esc → Online zu zweit → **Beitritt annehmen** (oder Ablehnen, dann gilt ein neuer Code). Im Kampf, in Gesprächen und Szenen wartet die Anfrage. Schritt für Schritt steht es in Abschnitt 7 der Anleitung ([DE](anleitung-tester.md#7-online-zu-zweit-nur-wenn-seb-dich-darum-bittet), [EN](anleitung-tester-en.md#7-online-co-op-only-if-seb-asks-you-to)).

Die Umleitung (TURN) läuft seit 22.12. über die Edge Function `nebelakten-turn`. Die Funktion ist angelegt. Bis die restlichen Einrichtungsschritte erledigt sind (siehe [checkliste-seb.md](checkliste-seb.md#online-koop-umleitung-einrichten)), klappt Online-Koop **nur bei direkter Verbindung**. Das geht meist auch zwischen zwei Haushalten mit normalem Internet; über Mobilfunk, Hotspot, Firmen- oder Schulnetz scheitert es eher. Darum steht in der Anleitung „Online nur, wenn Seb darum bittet“.

## Zwei Einstiege vergleichen (A/B)

Seit 2026-11-30 beginnt ein neues Spiel mit dem **Fall** (Variante „fall“): Marlowe empfängt dich gleich im Revier und schickt dich zur Laterne, Greta erzählt von sich aus vom Wiegenlied, und Holts Kampftraining kommt erst, wenn im Fall zum ersten Mal Gefahr droht (Greta warnt vor dem Ding im Nebel, „Kein Unfall“ ist erkannt, oder ein echter Kampf steht an). Bis zum Bericht bei Marlowe erscheinen Meldungen nacheinander, Lexikon-Einträge kommen gesammelt nach dem Fall.

Der alte Einstieg (Variante „training“: Holts „Übung 1/6“ vor Marlowe) bleibt zum Vergleich. Die Wahl gilt pro Gerät für **neue** Spiele:

| Link | Neues Spiel beginnt mit |
| --- | --- |
| `?playtest=1&einstieg=fall` | dem Fall (Standard) |
| `?playtest=1&einstieg=training` | dem alten Training |
| `?playtest=1&einstieg=wechsel` | abwechselnd: erst Fall, beim nächsten neuen Spiel Training, usw. |

Am besten bekommt die Hälfte der Tester den einen, die andere Hälfte den anderen Link. Was zählt: **Wie viele beginnen nach Fall 1 freiwillig Fall 2?**

Das misst das Spiel selbst. Im Playtest-Paket steht unter `zusammenfassung.einstieg`:

- `variante`: `fall` oder `training`
- `marken`: Spielzeit in Sekunden bis `marlowe` (Auftrag), `laterne` (erste Spur), `training` (Holt besiegt), `fall1` (Fall 1 gelöst), `bericht` (bei Marlowe berichtet), `fall2` (erste eigene Spur in Fall 2)
- `fall2Begonnen`: `true`, wenn der Tester in Fall 2 selbst etwas herausgefunden hat. Fehlt `fall2`, obwohl `fall1` da ist, hat er nach Fall 1 aufgehört.

Code: `src/core/Einstieg.js`, Test `tests/einstieg_fall.test.js`.

Code: `src/core/PlaytestModus.js`, `src/ui/PlaytestUi.js`, Test `tests/playtest_modus.test.js`.

## Online-Fragebogen

Link: **https://wuerfelduell.github.io/Nebelakten/fragebogen.html** (am Handy, ohne Konto). Mit `?kapitel=k2` ist das Kapitel schon gewählt.

Die Antworten landen in der Supabase-Tabelle `nebelakten_fragebogen` (Migration [docs/supabase/nebelakten_fragebogen.sql](../supabase/nebelakten_fragebogen.sql)). Tester können nur einfügen, nichts lesen. Lesen: Supabase → Table Editor → `nebelakten_fragebogen`, oder im SQL-Editor:

```sql
select created_at, name, kapitel, pfad, modus, spannung, weiterspielen, freund, kaempfe, blocker, verwirrung, genervt, freitext
from public.nebelakten_fragebogen order by created_at desc;
```

Höchstens 300 Bögen insgesamt und 20 je Stunde (Schutz gegen Fluten).

**Kapitelende, EA-Ende und Kapitel 4 (seit 06.12.):** Bei K1–K3 fragt der Bogen nach dem Kapitelende (erreicht? abrupt oder rund? wusstest du, wie es weitergeht?), bei K3 zusätzlich nach dem Starling-Kampf, ob das EA-Ende verstanden wurde und bewusst wirkte, ob in K4 weitergespielt wurde, wie viel Lust der K4-Anfang macht und ob der Umfang K1–K3 einen EA-Kauf wert ist. Dafür gibt es **keine neuen Spalten** (Tabelle unverändert): Die Antworten stehen als feste Zeilen vorn im Feld `freitext`, danach folgt der eigene Text des Testers:

```
[Kapitelende] erreicht: ja · rund: 4/5 · weiter klar: 3/5
[EA-Ende] Starling: verloren · EA-Ende verstanden: ja · bewusst: 4/5 · K4 gespielt: kurz · Lust K4: 4/5 · EA-Kauf: 3/5
[Übergang K4] Was der Tester zum Übergang schreibt
```

Auswerten im SQL-Editor:

```sql
select created_at, name, kapitel,
       substring(freitext from '\[Kapitelende\][^\n]*') as kapitelende,
       substring(freitext from '\[EA-Ende\][^\n]*') as ea_ende,
       substring(freitext from '\[Übergang K4\][^\n]*') as uebergang_k4
from public.nebelakten_fragebogen
where kapitel <> 'einstieg' order by created_at desc;
```

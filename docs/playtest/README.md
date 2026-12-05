# Playtest-Paket

Alles für einen Playtest der Nebelakten in einem Ordner.

Stand 01.12.2026: Gespielt wird **von vorne** (Spielstand-Dateien gibt es seit PR #869 nicht mehr). Schwerpunkt dieser Runde ist der **Einstieg**: Wer spielt nach Fall 1 freiwillig weiter, mit Einstieg A (Fall zuerst) oder B (Training zuerst)?

| Datei | Für wen | Wozu |
| --- | --- | --- |
| [einladung.md](einladung.md) | Seb | Einladungsnachricht DE und EN zum Kopieren |
| [anleitung-tester.md](anleitung-tester.md) | Tester | Start, Steuerung, Notizen (Blocker / Verwirrt / Wäre schön), Paket schicken |
| **[Online-Fragebogen](https://wuerfelduell.github.io/Nebelakten/fragebogen.html)** | Tester | Nach jedem Kapitel am Handy ausfüllen (2–3 Minuten, Kapitel als Auswahl, Bildschirmfoto möglich) |
| [fragebogen.md](fragebogen.md) | Tester | Lange Fassung zum Ausdrucken (10–15 Minuten) |
| [testszenarien.md](testszenarien.md) | Tester und Seb | Was je Kapitel ausprobiert werden soll, worauf achten |
| [checkliste-seb.md](checkliste-seb.md) | Seb | A/B-Verteilung, Ablauf am Testtag, Auswertung (auch SQL für hochgeladene Notizen) |

## Kurz für Tester

1. Den Link von Seb öffnen (`https://wuerfelduell.github.io/Nebelakten/?playtest=1&einstieg=…`; Chrome, Edge oder Firefox am Rechner; Handy geht auch).
2. Neues Spiel, spielen bis Fall 1 gelöst ist, danach nur weiter, wenn du Lust hast.
3. Wenn dir etwas auffällt: **N** drücken (Handy: Stift oben rechts), zwei Sätze schreiben, Strg+Enter. Wer angemeldet ist, lädt die Notiz gleich hoch.
4. Am Ende: **Esc → Hilfe → Playtest-Paket exportieren**. Die Datei `nebelakten-playtest-….json` an Seb schicken.
5. Nach jedem Kapitel den [Online-Fragebogen](https://wuerfelduell.github.io/Nebelakten/fragebogen.html) ausfüllen (Link mit Kapitel vorgewählt: `?kapitel=einstieg`, `k1`, `k2`, `k3`).

## Der Playtest-Modus im Spiel

Der Link mit `?playtest=1` schaltet den Playtest-Modus auf diesem Gerät ein (bleibt an, bis `?playtest=0` oder Esc → Hilfe → Playtest-Modus: aus). Er ändert **keine Spielwerte**, sondern nur:

- Der Notiz-Knopf (**N Notiz**) steht auch am Rechner oben rechts im Bild.
- Nach Niederlagen und Rückzügen, und nach gewonnenen Boss- oder Elitekämpfen (höchstens alle 5 Minuten), steht unter dem Kampfergebnis eine kurze Erinnerung an eine Notiz.
- Beim ersten Betreten der Welt erscheint ein Hinweis, dass der Modus an ist.
- Mit Konto (Hauptmenü → Konto & Cloud) gehen Notizen direkt in die Supabase-Tabelle `nebelakten_playtest_notes` (höchstens 500 je Konto). Jede Notiz trägt auch die Einstieg-Variante und die Marken (`kontext.einstieg`).
- **Playtest-Paket exportieren** (Esc → Hilfe, oder in der Notizliste) legt eine einzige Datei an mit: allen Notizen (mit Ort, Kapitel, Pfad, Sequenz, Schwierigkeit, letztem Kampf und kleinem Bildschirmfoto), dem Kampfprotokoll aller Kämpfe auf diesem Gerät, der Statistik des laufenden Spielstands und einer Zusammenfassung.

Das Kampfprotokoll läuft immer mit, auch ohne Playtest-Modus. Die Einzel-Exporte (Notizen als Markdown/JSON, Kampfprotokoll unter Esc → Fortschritt → Statistik) gibt es weiterhin.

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

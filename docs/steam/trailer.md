# Trailer K1–K3: Skizze und Rohschnitt (Stand 16.12.2026)

Rohschnitt DE/EN (65 s, 1920 × 1080, 60 fps) liegt im Projektordner unter `steam/trailer/rohschnitt_de.mp4` und `rohschnitt_en.mp4`, die Einzeltakes unter `steam/trailer/takes-de/` und `takes-en/`. Alle Takes sind am 16.12. neu aufgenommen, also mit der einheitlichen Kampfskala (PR #134), den neuen Starling-Blättern und den K1–K3-Fixes bis PR #354.

## Neu bauen

```sh
npm run build
npm run trailer                      # DE-Takes → trailer-aufnahmen/
npm run trailer -- --sprache en      # EN-Takes → trailer-aufnahmen/en/
npm run trailer:musik                # Musik → trailer-aufnahmen/musik/
python3 tools/trailer/rohschnitt.py trailer-aufnahmen de rohschnitt_de.mp4
python3 tools/trailer/rohschnitt.py trailer-aufnahmen en rohschnitt_en.mp4
```

Steam-Vorgabe: Trailer zeigt echtes Spiel, die ersten Sekunden zählen (Autoplay ohne Ton auf der Shopseite). Deshalb steht der Text unten im Kinobalken, nie über dem Spielbild.

## Ablauf (65 s)

| Zeit | Bild | Text DE | Text EN | Musik |
|---|---|---|---|---|
| 0:00 | Ashgrove im Nebel | In Kettlegate erlöschen die Laternen. | In Kettlegate, the lanterns are going out. | Titel |
| 0:04,5 | Geistsicht am Brückensiegel | Sieh, was andere nicht sehen. | See what others cannot. | Titel |
| 0:08,5 | Gespräch mit Greta (Vollbild) | – | – | Titel |
| 0:13,5 | Notizbuch: „Kein Unfall“ (Vollbild) | – | – | Titel |
| 0:19,5 | Altmarkt | Befrage die Stadt. Zieh deine eigenen Schlüsse. | Question the city. Draw your own conclusions. | Titel |
| 0:23,5 | Erster Trank (3× Ausschnitt) | Trink den Trank. Werde Pfadgänger. | Drink the potion. Become a Pathwalker. | Titel aus |
| 0:27,5 | Kampf im Lagerhaus | Rundenkämpfe mit Taktgefühl. | Turn-based fights with timing. | Boss (harter Einsatz) |
| 0:34,5 | Wexmoor-Oberstadt im Regen | Drei Städte. Jede verbirgt etwas. | Three cities. Each one hiding something. | Boss |
| 0:39 | Bahnhof Wexmoor | – | – | Boss |
| 0:42,5 | Kalkmarkt Dunscar | – | – | Boss |
| 0:47 | Zwei Ermittler am Kanal | Allein oder zu zweit – lokal und online. | Solo or co-op – local and online. | Boss |
| 0:51,5 | Starling-Kampf | **Wer unvorbereitet kämpft, verliert.** (neu) | **Fight unprepared and you will lose.** (neu) | Boss |
| 0:57 | Schwarz | – | – | – |
| 0:58 | Logo | Early Access · Kapitel 1–3 / Jetzt auf Steam wunschlisten | Early Access · Chapters 1–3 / Wishlist now on Steam | Fall gelöst |

## Neu gegenüber 06.12.

- Alle Takes neu aufgenommen (aktuelle Grafik). Rohschnitt-Skript liegt jetzt im Repo (`tools/trailer/rohschnitt.py`, Schrift `tools/trailer/pixelify-sans.ttf`, OFL).
- Starling-Take beginnt bei 2,3 s: Der Take greift sofort an, darum lag vorher das Boss-Namensband über dem ersten Taktbalken und Starlings Auftrittsbild doppelt im Bild. Das passiert auch im Spiel, wenn man direkt nach dem Kampfbeginn angreift.
- Neue Zeile zur Härte beim Starling-Kampf (Seb 08.12.: Das Spiel soll gefährlich sein).

## Für den Feinschnitt (Schnittprogramm, nicht per Skript)

1. Schnitte auf die Schläge der Bossmusik legen.
2. Geräusche aus den `_mit_ton.mp4` leise unter die Musik (Regen, Treffer, Trank).
3. Länger auf 75–85 s, wenn es zwei Takes mehr gibt, die heute fehlen: ein Kampf in Dunscar (K3) und eine Gestalt-Verwandlung oder ein Sequenz-Aufstieg später im Spiel. Beides braucht einen eigenen Aufbau in `tools/trailer/szenen.mjs`.
4. „Lokal und online“ nur stehen lassen, wenn der Online-Koop im Steam-Build vor dem Hochladen getestet ist (Plan 05.12.: Supabase-Koop auch in der Exe).

## Capsules und Shopgrafiken

Fertig und hochladbar: `docs/steam/capsule/` (Header, Small, Main, Vertical mit echtem Logo) und `docs/steam/satz2/` (Library, Hero, Logo, Event-Bilder, Icon). Hier ist nichts Neues nötig. Die KI-Herkunft der Shopgrafiken gehört in die [KI-Angabe](ki_angabe.md).

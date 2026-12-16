# Steam-Screenshots K1–K3

Stand 16.12.2026. Acht echte Spielbilder mit Oberfläche, 1920 × 1080, je Deutsch und Englisch (`screenshots/de/`, `screenshots/en/`, Übersicht `screenshots/uebersicht_de.png` / `_en.png`). Steam verlangt mindestens fünf Bilder aus dem Spiel; Schrift und Bedienelemente dürfen und sollen drin sein.

## Empfohlene Auswahl (6) und Reihenfolge

| Platz | Datei | Was es zeigt | Warum |
| --- | --- | --- | --- |
| 1 | `05_k1_kampf.png` | Kampf im Lagerhaus, Taktleiste „Meisterhaft!“ | Erstes Bild entscheidet: zeigt sofort Kampf mit Timing |
| 2 | `03_k1_notizbuch.png` | Fallakte: zwei Quellen → „Kein Unfall“, Stempel „Spur bestätigt“ | Das Ermittlungs-Herzstück |
| 3 | `02_k1_geistsicht.png` | Geistsicht macht Spuren an der Brücke sichtbar | Okkulte Seite in der Welt |
| 4 | `04_k1_gespraech.png` | Greta mit Porträt und Antworten | Figuren und Gespräche |
| 5 | `06_k2_wexmoor.png` | Salzmarkt von Wexmoor im Regen | Zweite Stadt, Wetter |
| 6 | `08_k3_starling.png` | Starling am Endbahnhof von Dunscar | Bosskampf am EA-Ende |

Reserve: `01_k1_altmarkt.png` (Kettlegate bei Dämmerung), `07_k3_kalkmarkt.png` (Dunscar, eher ruhig).

## Bekannte Schwächen (ehrlich)

- Die Kampfbilder zeigen einen frischen Ermittler (88 Leben). Bei Starling steht 8236 Leben oben rechts. Wer genau hinsieht, sieht den Abstand. Für ein echtes K3-Bild bräuchte es einen Spielstand aus einem Durchlauf mit Seq 5 und passender Ausrüstung (Seb oder ein Tester kann am Endbahnhof mit **K** den Fotomodus nutzen oder einfach F12/Steam-Taste drücken).
- Der Kampftext oben links ist der Hinweis zur Taktleiste („Drücke E oder Leertaste …“). Er erklärt die Mechanik, stört aber etwas. Wer ihn weg haben will: Bild im Fotomodus (Tab) aufnehmen.
- Die Weltbilder liegen um 18 Uhr (Dämmerung), dadurch eher dunkel. Steam zeigt Bilder klein; hell und kontrastreich wirkt besser. Wenn Seb ein Tagbild am Altmarkt will, im Skript `nacht`/Uhrzeit anpassen.

## Neu aufnehmen

```sh
npm run build
node tools/steam/screenshots.mjs              # Deutsch, alle acht
node tools/steam/screenshots.mjs --sprache en # Englisch
node tools/steam/screenshots.mjs --nur k1_kampf
```

Die Bilder landen in `steam-screenshots/<sprache>/` (nicht im Repo). Aufbau wie die Trailer-Takes (`tools/trailer/szenen.mjs`): frischer Spielstand je Bild, Wetter und Tageszeit echt eingestellt, Meldungen (Zeitung, Post) ausgeblendet. Spielwerte werden nicht verändert.

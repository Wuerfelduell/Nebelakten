# KF – Gegner ohne eigene Grafik

**Status: Bestandslauf nicht ausgeführt; dieser Bericht ist noch nicht abgenommen.**

Die GitHub-Dateischnittstelle war verfügbar, aber es stand kein ausführbarer
Repository-Checkout mit Spieldaten und PNGs zur Verfügung. Ein Git-Clone scheiterte
an der Netzwerkverbindung. Deshalb sind keine Gegnerzahlen, Dateibefunde oder
Figurenhöhen als gemessen ausgewiesen.

## Zusammenfassung (offen)

| Kapitel | Begegnungen | Kampfblatt fehlt / geteilt / Variante | Bestiar fehlt / geteilt | Kartenfigur fehlt | Alpha-Höhe |
|---|---|---|---|---|---|
| 1 – Kettlegate | offen | offen | offen | offen | offen |
| 2 – Wexmoor | offen | offen | offen | offen | offen |
| 3 – Dunscar | offen | offen | offen | offen | offen |
| 4 | offen | offen | offen | offen | offen |
| 5 | offen | offen | offen | offen | offen |
| 6 | offen | offen | offen | offen | offen |
| 7 | offen | offen | offen | offen | offen |

## Reproduzierbarer Bestandslauf

Im Repository-Wurzelordner ausführen:

```sh
node tools/codex/grafik_luecken.mjs --write
npm test
git diff --stat
```

Der erste Befehl ersetzt ausschließlich diesen Bericht durch die tatsächliche
Auswertung. Ohne `--write` wird Markdown auf stdout ausgegeben.
Das Skript lädt die Begegnungen über `tests/helpers.js` (`loadContent()`) und
importiert die Registries aus `src/world/assets.js`; es liest den Quelltext
dieser Datei nicht als Text und ändert ihn nicht.

Es vergleicht aufgelöste Bildpfade über sämtliche Begegnungen hinweg, prüft die
Existenz der Dateien, weist Varianten und Animationsaliase separat aus und
bestimmt bei bekannten Zellmaßen die Höhe des nichttransparenten Alpha-Rahmens
der ersten Zelle. Nicht eindeutig auflösbare Registry-Werte und Kapitel werden
ausdrücklich als offen markiert. Kapitel 1–3 stehen zuerst. Die Zuordnung anhand
eines ID-Präfixes ist eine gekennzeichnete Heuristik.

## Abnahme / offene Punkte

- Synthetischer Test der Auswertungslogik: vier fiktive Begegnungen, geteiltes
  Kampfblatt, Variante, Kapitelzuordnung einschließlich Kapitel 7 und offene
  Kapitelzuordnung. Bestanden; kein Test mit echten Spieldaten.
- Importierbarkeit und konkrete Form der Registries unter Node: noch ungeprüft.
- PNG-Alpha-Messung mit echten Spielgrafiken: noch ungeprüft. Adam7-interlaced
  PNGs werden als nicht messbar markiert.
- Vollständige Tabellen mit IDs, Namen, Boss/Elite und Einzelbefunden: werden
  erst beim Bestandslauf erzeugt.
- `npm test`: nicht ausgeführt (kein lokaler Checkout).
- Keine Grafik, keine bestehenden Dateien und kein Spielcode geändert.

Die statische Prüfung kann fehlende Registrierungen und Dateipfade feststellen,
aber keine Laufzeit-Fallbacks, tatsächliche Sichtbarkeit oder visuelle
Umfärbungen bestätigen. Bis zur Ausführung und Überprüfung des erzeugten
Berichts bleibt KF offen.

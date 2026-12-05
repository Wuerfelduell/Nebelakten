# Nebelakten – Stadtarchiv: 157 von 200 Motiven

**Zwischenstand wegen erreichtem Bildgenerierungs-Tageslimit.**
Dieses Archiv enthält 157 fertige, geprüfte Pixelgrafiken. Geplant waren 200;
43 Motive konnten wegen des Dienstlimits noch nicht erzeugt werden.
Es wurden keine Platzhalter oder Duplikate ergänzt, um die Zielzahl zu erreichen.

Stand: 30.11.2026. Vom Bilddienst gemeldeter Reset: **01.12.2026, 12:05:53 Uhr MEZ**.
Die Fortsetzung ist nicht automatisch eingeplant.

## Tatsächlich enthalten

| Bereich | Geliefert | Geplant | Fehlend | Raster |
| --- | ---: | ---: | ---: | --- |
| Inventar-Icons | 84 | 100 | 16 | 32×32 |
| Umgebungsobjekte | 43 | 60 | 17 | 64×64 |
| NPC-Porträts | 30 | 40 | 10 | 64×64 |
| **Gesamt** | **157** | **200** | **43** | |

Jede PNG ist ein eigenständiges Motiv. Die ZIP enthält genau 157 PNG-Dateien.
Die Offline-Vorschau verwendet dieselben Bilder. Metadaten und Dokumentation
zählen nicht als zusätzliche Assets.

## Schnell ansehen

1. Die ZIP vollständig entpacken.
2. `VORSCHAU.html` im Browser öffnen; Internet oder Server sind nicht erforderlich.
3. Nach Motiv, Beruf, ID oder Stichwort suchen und nach Typ oder Thema filtern.
4. Ein Bild anklicken, um Maße, Dateipfad und die einzelne PNG aufzurufen.

Ohne JavaScript bleibt eine feste Bilderübersicht sichtbar; Suche und
Detailfenster benötigen JavaScript. Mit den Hintergründen Hell, Dunkel und
Transparenzraster lassen sich die Konturen vergleichen.

## Ablage

```text
public/sprites/
  manifest-nb2.json
  nb2/
    items/        84 PNGs, 32×32
    props/        43 PNGs, 64×64
    portraits/    30 PNGs, 64×64
VORSCHAU.html
KATALOG.csv
PALETTE.gpl
PROMPTS.json
QUALITAETSPRUEFUNG.json
FORTSETZUNG.md
FORTSETZUNG_43_MOTIVE.json
validate_pack.py
README.md
```

Alle IDs und Bilddateien beginnen mit `nb2_`. Sie sind unabhängig von den
früheren Packs `nebel200`, `reserve200` und `future200` und von den laufenden
Kapitelpaketen. Die Darstellungen wurden neu erzeugt; verwandte Berufe oder
Gerätekategorien können in der bestehenden Spielwelt bereits vorkommen.

## Einbau ins Spiel

Den Inhalt von `public/sprites/` bei Bedarf in den gleichnamigen Ordner von
Wuerfelduell/Nebelakten kopieren. `manifest-nb2.json` enthält nur die tatsächlich
vorhandenen Bilder. `file` ist relativ zu `public/sprites/`; `archivePath`
enthält den vollständigen Pfad innerhalb des entpackten Pakets.

Die Registrierung im Asset-Ladesystem und die Zuordnung zu Items, Karten oder
Dialogen erfolgen später. Dieses Paket ändert keinen Spielcode und weist den
Bildern noch keine Spielfiguren oder Gegenstände zu. Es wurde kein PR erstellt.

Icons sind für 32×32 gedacht. Falls ein konkretes UI 16×16 verlangt, das
jeweilige Motiv gezielt verkleinern und auf Lesbarkeit prüfen. Vergrößerungen
mit Nearest Neighbor bzw. CSS `image-rendering: pixelated` darstellen.

Props sind freigestellte Einzelobjekte in Top-down-3/4-Ansicht. Sie sind keine
nahtlosen Bodentexturen oder automatisch begehbaren Tiles. Im 16er-Kartenraster
belegt ihre Grafik 4×4 Felder; die tatsächliche Kollisionsfläche und Verdeckung
müssen pro Objekt passend festgelegt werden.

Die Figurenbilder sind statische Kopf-/Schulterporträts für Dialoge. Sie
enthalten keine Laufrichtungen, Kampfposen oder Animationen. Die Berufe legen
keine Namen, Pfade, Fraktionen oder kanonischen Biografien fest.

## Grafikstandard

- PNG mit RGBA und echter Transparenz.
- Alpha ausschließlich 0 oder 255, keine halbtransparenten Exportkanten.
- Gemeinsame Palette mit 32 Farben aus dem bestehenden Repo-Standard.
- Pro Bild höchstens 32 sichtbare Farben; gedämpftes Schiefer, Nebel, Ruß, Moos, Rost, Messing und Bein.
- Licht von oben links, dunkle Konturen und transparenter Außenrand.
- Exakt 32×32 bzw. 64×64; harte Pixelkanten ohne weiche Exportinterpolation.

`PALETTE.gpl` kann in gängige Pixelgrafik-Editoren importiert werden.

## Entstehung und Prüfung

Alle 157 enthaltenen Motive wurden einzeln mit der integrierten Bildgenerierung
erzeugt. `PROMPTS.json` enthält die tatsächlichen vollständigen Eingaben je
Motiv. Die größeren Quellen wurden technisch exportiert: transparente
Außenfläche beschnitten, ganzzahlig teilbares Raster aufgefüllt, per Nearest
Neighbor reduziert, auf die bestehende Palette abgebildet und mit binärem
Alpha gespeichert. In der ZIP liegen die fertigen Spielgrafiken, keine
zusätzlichen hochauflösenden Varianten.

`QUALITAETSPRUEFUNG.json` dokumentiert die technischen Ergebnisse getrennt vom
unvollständigen Lieferstatus. Alle vorhandenen PNGs wurden auch in
Kontaktübersichten visuell geprüft. Die Prüfung lässt sich mit Python und
Pillow nach dem Entpacken wiederholen:

```bash
python validate_pack.py
```

Der konkrete Maßstab, Kontrast vor Szenenhintergründen und die Kollisionsfläche
werden beim späteren Einbau geprüft.

## Die fehlenden 43 Motive

`FORTSETZUNG_43_MOTIVE.json` enthält ausschließlich die noch nicht erzeugten
Motive mit eindeutigen IDs, Zielpfaden, Maßen und vollständigen Prompts.
`FORTSETZUNG.md` beschreibt die Fortsetzung. Vorhandene Bilder bleiben dabei
erhalten; nach dem Reset werden nur die fehlenden Motive ergänzt.

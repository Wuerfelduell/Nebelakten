# IK: Echte Bilder für drei Reise-Zwischenszenen (3 NEUE Bilder, Probe IK1 zuerst)

07.12. neu gefasst: Codex meldete „schon fertig“, weil es die vorläufigen Ersatzbilder fand. Jetzt steht oben im Prompt, was NICHT zählt.

Seb 07.12.: In der Galerie („Szenen ansehen“) und beim Kapitelwechsel waren sechs Einstellungen nur im Code gezeichnet (dunkel, leichte Effekte). Vier zeigen jetzt vorhandene echte Bilder. Für drei Momente gibt es kein passendes Bild:
- „Über das Moor“ (K1→K2) zeigt vorerst R_szene_lichter (Moor bei Nacht, aber kein Zug).
- „Die Himmelsstadt“ (Sturz, Ende K3) zeigt vorerst den Thron (hs_szene_rezept), kein Fallen.
- „Die Linie nach unten“ (K4→K5) ist vorerst ganz weg, der Text läuft über dem Briarholt-Bild.

Erst IK1 als Probe schicken, nach Sebs OK IK2+IK3.

```
NEUE BILDER ZEICHNEN. Diese drei Dateien gibt es im Repo NOCH NICHT: public/sprites/ui/scenes/zw_moor_zug.png, zw_sturz.png, zw_linie_unten.png. Sie müssen neu erzeugt werden. „Gibt es schon“ / „ist schon fertig“ ist FALSCH und keine gültige Antwort.
Die Bilder, die das Spiel dort vorerst zeigt, passen NICHT und dürfen NICHT kopiert, umbenannt oder als Ergebnis gemeldet werden:
- R_szene_lichter.png (Moor ohne Zug) ist KEIN Ersatz für zw_moor_zug.png
- hs_szene_rezept.png / hs_szene_thron_knarrt.png (Thron, niemand fällt) sind KEIN Ersatz für zw_sturz.png
- bh_ankunft.png (Kutschenhof, kein Zug) ist KEIN Ersatz für zw_linie_unten.png
Alle anderen genannten Dateien sind nur Stilvorlagen. Prüfe vor der Antwort: Datei existiert unter dem genannten Pfad, ist 480x270, ist ein neu gemaltes Bild mit dem beschriebenen Motiv. Sonst bist du nicht fertig.

Erzeuge PNGs für das Pixel-Mystery-Spiel im Repo https://github.com/Wuerfelduell/Nebelakten. Fang sofort an, keine Rückfragen.

Stil exakt wie die vorhandenen Szenenbilder public/sprites/ui/scenes/ds_nachtzug.png und public/sprites/ui/laden_19.png (beide ansehen, Pflichtvorlage für Palette, Pixelgröße, Licht): viktorianisch-düstere Industriewelt, gedämpftes Blaugrau mit warmem Laternen-/Fensterlicht, harte Pixel, kein Anti-Aliasing, keine weichen Verläufe, Dithering erlaubt. Format 480x270, deckend (kein Alpha), kein Text, keine Schrift, keine Rahmen. Groß generieren, nur ganzzahlig Nearest Neighbor auf exakt 480x270 setzen. Unteres Fünftel ruhig halten (dort liegt der Textkasten), wichtige Motive in der Bildmitte (das Bild fährt langsam 2–3 % seitlich).

IK1 (PROBE) public/sprites/ui/scenes/zw_moor_zug.png – „Über das Moor“, Nacht: Ein Nachtzug (Lok + 3 Wagen wie in laden_19, gelbe Fenster) fährt auf einem niedrigen Damm quer durch ein weites, flaches Moor. Schwarzes Wasser mit Mondspiegelung, Birkengerippe, Schilf, Torfstiche, tief liegender Nebel. Weit draußen im Moor zwei, drei kleine bleiche Lichter (Irrlichter), die nicht zu Häusern gehören. Am Horizont kaum erkennbar ein Leuchtturm. Kein Ort, keine Häuser im Vordergrund.

IK2 public/sprites/ui/scenes/zw_sturz.png – „Die Himmelsstadt“, Sturz: Blick von unten nach oben. Oben die weißgoldene Himmelsstadt auf Wolken (Säulen, Kuppeln, Stil wie public/sprites/ui/scenes/hs_szene_thron_knarrt.png), mitten darin ein gesprungener Boden, aus dem Spalt fällt eine kleine dunkle Figur im Mantel mit Hut (Ermittler wie public/sprites/characters/player_idle.png, Gesicht nicht erkennbar) kopfüber nach unten, mit einer Spur aus glühenden Funken/Glut. Unten dunkle Wolkenschicht, durch die Lücken tief unten die Lichter einer terrassierten Industriestadt (Calderwick wie public/sprites/ui/laden_12.png). Bedrohlich, nicht heroisch.

IK3 public/sprites/ui/scenes/zw_linie_unten.png – „Die Linie nach unten“, Nacht: Ein Güterzug mit offenen Plattformwagen fährt eine steile Gebirgsstrecke abwärts, Serpentine mit Brücke/Viadukt. Auf einem Wagen sitzen zwei kleine Figuren auf Holzkisten unter einer Plane (von hinten, Mäntel, keine Gesichter). Raureif, leichter Schneefall, Nebelbänke im Tal, tief unten schwach die warm leuchtenden Glaskuppeln eines Kurortes (Gewächshauskuppeln wie public/sprites/ui/scenes/bh_ankunft.png).

Ergebnis: EIN Pull Request (Branch art/ik-zwischenszenen) nur mit den fertigen PNGs, kein Code. Danach kurz auf Deutsch antworten, welche Nummern fertig sind.
```

## Einbau-Notiz (Claude)
In src/data/zwischenszenen.js: BILD um `zwMoorZug: { szene: 'zw_moor_zug' }` usw. ergänzen; sceneUrl kennt nur registrierte Ids, darum die drei Ids in der Szenen-Liste in src/world/assets.js eintragen (wie hs_szene_*), Titel in src/data/galerie.js BILDER_SZENEN + EN in src/i18n/en/galerie.json.
- k1k2 Einstellung 2: bild → zwMoorZug.
- sturz Einstellung 1: bild → zwSturz (statt hsThron).
- k4k5: wieder eigene Mitte-Einstellung { fahrzeug: 'fracht', bild: zwLinieUnten, ort: 'Die Linie nach unten', zeit: 'Nacht', fx: ['schnee','nebel'] } mit Rivale/Frost/Koop-Zeile, „Ein Kurort …“ zurück auf den Briarholt-Shot (vor PR Nebelakten „Echte Bilder Zwischenszenen“ so gewesen, git log).
Vorher Vergleichstafel mit ds_nachtzug/laden_19 nebeneinander bauen und Seb zeigen.

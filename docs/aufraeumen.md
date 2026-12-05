# Aufräumen ohne Verhaltensänderung (2026-11-29)

## Erledigt
- 32 tote Definitionen entfernt: Exporte und Konstanten, die nirgends in `src/`, `tests/` oder `tools/` benutzt wurden
  (z. B. `isEnglish`, `onLangChange`, `refreshTexts`, `playerName`, `onKeymapChange`, `actionKeyName`, `onZugang`,
  `vorziehen`, `kgjGruppeVon`, alte Bild-URL-Konstanten in `assets.js`). Darunter vier Zahlen, die nie gelesen wurden
  (`ECHO_PCT`, `MASKE_SPARE_PCT`, `SPUR_CHANCE`, `FORM_UNRUHE_PER_SEC`): Sie wirkten wie Stellschrauben, hatten aber
  keine Wirkung. Die echten Werte stehen weiter an ihrer Stelle, an der Balance ändert sich nichts.
- Acht gleiche `esc()`-Hilfsfunktionen (HTML entschärfen) in `src/ui/` zu einer gemeinsamen `src/ui/esc.js` zusammengelegt.
  `Ui.js` und `TestUi.js` behalten ihre eigene Fassung, weil sie sich minimal anders verhält.

## Bewusst nicht angefasst
- **Grafiken/Klänge in `public/`:** Ein reiner Namensabgleich findet rund 3100 Dateien (26 MB), deren Dateiname nirgends
  wörtlich im Code steht. Fast alle werden aber zur Laufzeit zusammengesetzt (`enemy_${id}`, `F_`/`AK_`-Präfixe,
  Sound-Manifeste, Vorrats-Zips reserve200/nebel200/future200). Ohne Laufzeitprotokoll ist Löschen zu riskant.
  Sicher ungenutzt, aber als Vorrat zum späteren Einbau gedacht: `sprites/ui/skills_hoch/` (55 Icons, „runtime integration pending“)
  und `sprites/items32/laeutersalz.png`.
- **EN-Wörterbuch:** 26 790 Einträge, davon 144 doppelt mit gleichem Text (zusammen ca. 4 KB) und 44 doppelt mit
  unterschiedlichem Text (der später geladene gewinnt). Ein Abgleich gegen den deutschen Quelltext findet ca. 3500
  Einträge ohne wörtlichen Treffer, die meisten sind aber zur Laufzeit zusammengesetzte Sätze (Namen, Zahlen,
  Rivalen-Texte). Nicht gelöscht.
- **Sehr große Dateien:** `src/world/assets.js` (272 KB), `src/world/WorldScene.js` (153 KB),
  `src/data/nebenaufgaben.js` (119 KB), `src/core/Combat.js` (109 KB). Ein Aufteilen wäre möglich, ist aber ein großer
  Umbau mit eigenem Risiko und gehört in einen eigenen Schritt.
- **`src/ui/Ui.js` aufgeteilt (29.11.):** Die Klasse `Ui` liegt jetzt in `Ui.js` (Kern: Aufbau, Fenster öffnen/schließen,
  Titel, Meldungen, Pause, Tasten) und acht Teil-Klassen, deren Methoden `mixin()` unverändert auf `Ui.prototype` legt:
  `UiHud.js`, `UiDialog.js`, `UiReise.js`, `UiNotizbuch.js`, `UiNotizbuchReiter.js`, `UiRitual.js`, `UiHandel.js`,
  `UiKampf.js`. Gemeinsame Hilfen (Icons, HTML-Bausteine) in `uiShared.js`. Neue Methoden einfach in die passende
  Teil-Datei schreiben; `mixin()` bricht ab, wenn ein Name doppelt vorkommt. Tests, die den Quelltext der Oberfläche
  durchsuchen, nehmen `uiSource()` / `UI_FILES` aus `tests/helpers.js`.
- JSON-Dateien unter `src/data/packs/`, die das Spiel nicht importiert, werden von `tools/packs/*` und `docs/story/*/pruefen.mjs`
  gebraucht und landen ohnehin nicht im Build.

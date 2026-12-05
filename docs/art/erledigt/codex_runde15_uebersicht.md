# Codex-Runde 15 (30.11.2026): Reihenfolge

Codex arbeitet **ohne Repo**: Prompt-Datei einfügen, **genau die oben im Prompt genannte Zip** hochladen. Codex liefert nur Bilder (PNGs, preview.png, silhouetten.png), den Einbau macht Claude. Ganz oben in jedem Prompt stehen: was hochladen, Modell/Aufwand, Ablauf (Probe zuerst).

| # | Prompt | Hochladen (Projektordner `codex-grok-prompts/pixel-art/vorlagen/`) | Codex | Probe zuerst | Bilder |
|---|---|---|---|---|---|
| 1 | `codex_EJ_gestalt_seq3_neu.md` – Gestalt Seq 3 neu, eigener Körperbau je Pfad | `gestalt-vorlagen-r15.zip` | groß, mittel | laterne + eisen | 30 |
| 2 | `codex_EK_gestalt_seq2_neu.md` – Gestalt Seq 2 neu, Pfadmotiv als schwebendes Ding | `gestalt-vorlagen-r15.zip` | groß, mittel | laterne + schluessel | 30 |
| 3 | `codex_EL_gestalt_seq1_neu.md` – Gestalt Seq 1, ersetzt EG | `gestalt-vorlagen-r15.zip` **+ EK-Ergebnis** `gestalt2c.zip` | groß, mittel | laterne + sq_uhr | 30 |
| 4 | `codex_EM_starling_gestalt.md` – Starling Seq 3 (Dunscar) und Seq 2 (Thron) | `starling-vorlagen.zip` | groß, mittel | starling_s3 idle + Verwandlung | 6 |
| 5 | `codex_EN_steam_auftritt.md` – Steam-Kapseln und Bibliothek | `steam-vorlagen.zip` | groß, mittel | main_capsule | 10 |

**So gibst du Codex ein Paket:** Prompt-Text einfügen, die Zip anhängen, schreiben: „Setze zuerst nur Teil A (Probe) um und warte dann.“ Probe ansehen (vor allem `silhouetten.png`: sehen die Stufen in schwarzen Umrissen klar verschieden aus?). Wenn gut: „Passt, jetzt Teil B.“ Wenn nicht: kurz sagen, was nicht passt, neue Probe.

Wenn das Kontingent knapp ist: **1 und 2 zuerst**, dann 4. Paket 3 erst, wenn 2 gut ist. Kleines Modell/niedriger Aufwand lohnt hier nicht, alle fünf sind neue Designs.

**Gestalt-Leiter (EJ/EK/EL):** Seq 4 aufrechte Kreatur → Seq 3 neuer Körperbau, geht noch → Seq 2 schwebendes Ding ohne Menschenkörper → Seq 1 schlanke Lichtgestalt vor stillem Rahmen. Gleich bleiben nur Farbe, Material und ein Erkennungszeichen je Pfad.

## Abgleich mit Runde 14 (nichts doppelt)
- Weiter offen aus Runde 14: EB Rivalen, EI Varrowmouth-Kampf, EH Maud/Oda, EF Endbilder, EE Kopfgeld, EC Koop-Rivalen.
- **EG (Seq 1) nicht mehr geben**, EL ersetzt es. Falls EG schon geliefert ist: einbauen, EL ersetzt es später.
- Heute geliefert und eingebaut: ED Logo, DU, DV, DW (PR #775–#779). Favicon/Glimmen des Logos ggf. per Skript nachbessern.

**Nicht in dieser Runde:** Pfadviertel-Stellvertretungen, Wächter je Pfad, Seiten-Akten-Enden Wexmoor, Grafik für die Narbe aus Licht. „Eigene Grafik für Waage, Moor und Uhr auf der Karte“ aus FEATURES.md wirkt veraltet (eigene Auren, Embleme, Pfadkarten, Zauberposen und Gestalten gibt es). Nächster freier Buchstabe: **EO**.

## Einbau (für Claude, nicht an Codex geben)
- **EJ/EK:** Dateinamen `_s3`/`_s2` bleiben, kein Code nötig (`formStageKeys`). Zip-Inhalt nach `public/sprites/characters|battle|ui/`, Manifest selbst schreiben (`manifest-gestalt3c.json` / `-gestalt2c.json`, Format `manifest-halbgott.json`, baseline 46). Alte Dateien vorher nach `public/sprites/_alt/` sichern. Prüfen: Kartengröße (`updateMachtGroesse`) bei breiten Formen (Spinnerin, Richter, Flügeltor, Moorspiegel), Aura-Lage (`placeAura`), Spieler 2. Vorher/Nachher nach `grafik-kunst/gestalt-seq3/`.
- **EL:** wie `_s2` in `src/world/assets.js` registrieren; `formStageKeys` in `src/core/Pathways.js` Stufe `still` → `s1` (`_still` bleibt Rückfall); `GEGNER_VARIANTEN` `hg_battle_<p>_s1 → hg_battle_<p>`; Glühen in `src/data/gestaltAnker.js`. Browserprüfung wie PR #721.
- **EM:** `BATTLE_SHEETS.enemy_starling_s3/_s2 = ['battle/starling_s3.png', 128, 128]`, Manifest selbst schreiben (Reihen wie `manifest-starling2.json`). Dunscar-Kampf: Phase 1 `enemy_starling`, Phase 2 auf `enemy_starling_s3` + `phase_in` (Mechanismus wie EI `_p2`); Starlings Fahrschein startet den Thron-Kampf in Phase 2. `K6_STARLING` (`src/data/zweiterAufstieg.js`): Phase 2 `enemy_starling_s2` statt getöntem `enemy_starling2`. Büsten in `BOSS_INTROS`, Zugbilder in `TURN_PORTRAITS`.
- **EN:** nur ablegen unter `docs/steam/art/`, Übersicht nach `/mnt/project-files/spielfunktionen/steam/`. Maße vor dem Steam-Upload mit der aktuellen Steamworks-Doku abgleichen.

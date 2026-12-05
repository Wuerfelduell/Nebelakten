# EL / sq_uhr — Die gewährte Minute — unvollständig

## Vorhanden

- `public/sprites/battle/hg_battle_sq_uhr_s1.png`: 576×576, 36 Frames, Reihen idle/attack1/attack2/special/hurt/defeated.
- `public/sprites/ui/hg_zug_sq_uhr_s1.png`: 32×32.

Neue generierte Rasterkunst mit dem eingebauten Imagegen-Werkzeug; Materialvorlage sind neue Seq3 und Seq4. Alte Seq2 nicht verwendet. Transparenz, Palette, Maße, Zellränder und Bewegung der vorhandenen Assets technisch geprüft; siehe verification.json.

## Fehlend und blockiert

`characters/hg_form_sq_uhr_s1.png` fehlt. Der vorbereitete Auftrag für die echte Vier-Richtungs-Kartenfigur wurde mit HTTP429 `usage_limit_reached` abgelehnt (Pro,24hFenster,resets_at1796123153). Es wurde kein altes Kartenblatt als neues ausgegeben. Kein API-/CLI-Fallback eingesetzt.

## Fortsetzen

1. Den in `prompts.txt` gesicherten `characters-prompt.txt` Auftrag mit der finalen Uhr-Kampfgestalt als Referenz generieren: 4×4, echte Ansichten unten/links/rechts/hinten, ruhiges Atmen und stehende Füße, keine Vorderseite im Rückenbild.
2. Auf128×192 exportieren,32×48Zellen,Fußlinie46,binäresAlpha,max32Farben,hartePixel.
3. SpecialFrames1–2 stärker körperlich einschließen lassen; Frames5–6 beide mit großem ruhigen Lichtring vollständig zeichnen. Vorhandener Frame6 kehrt bereits zumIdle zurück.
4. IoUZiel<0,45 ist nicht erreicht; keine Silhouette allein fürMesszahl verfälschen.
5. Vollständigen Root-Validator mit allen3RuntimeAssets erneut ausführen und Vorschau aktualisieren.

Prompts, gewählte Quellhashes und mechanische Exporttransformationen sind in prompts.txt/generation.json dokumentiert. Keine Änderung von Spielcode. Dieser Stand ist ein Draft und keine vollständige Abnahme.

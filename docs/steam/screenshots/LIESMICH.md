# Steam-Screenshots K1–K3 (16.12.2026)

Echte Spielbilder in 1920 × 1080 mit HUD und Menüs, aufgenommen per Skript aus dem aktuellen Build, **nur mit englischer Oberfläche** und **ohne Starling** (Seb 16.12.: Spoiler, keine deutsche UI auf Steam). Steam verlangt mindestens 5; die ersten 4 erscheinen ohne Klick auf der Shopseite. Reihenfolge = Upload-Reihenfolge, gilt für alle Sprachen.

| Nr. | Datei | Zeigt | Kapitel |
|---|---|---|---|
| 01 | `en/01_notebook_conclusion.png` | Notizbuch: zwei Hinweise ergeben „No accident“, Stempel „Lead confirmed“ | K1 |
| 02 | `en/02_combat_menu.png` | Rundenkampf im Lagerhaus mit Kampfmenü, Leben, Nerven, Konzentration | K1 |
| 03 | `en/03_dialogue_greta.png` | Gespräch mit Greta, Antwortmöglichkeiten | K1 |
| 04 | `en/04_wexmoor_station.png` | Bahnhof Wexmoor mit Dampflok | K2 |
| 05 | `en/05_dunscar_limemarket.png` | Kalkmarkt von Dunscar | K3 |
| 06 | `en/06_wexmoor_rain.png` | Oberstadt von Wexmoor im Regen | K2 |

## Neu aufnehmen

```sh
npm run build
node tools/steam/screenshots.mjs --nur fallwand,chorfanatiker,greta,bahnhof,kalkmarkt,wexmoor --bilder 8
```

Standard ist Englisch. Kandidaten landen in `steam-screenshots/en/<szene>_<n>.png` (nicht im Repo). Szenen und Aufbau kommen aus `tools/trailer/szenen.mjs`. Die Szene `starling` dort nicht für Steam verwenden. Meldungen (Zeitung, Lexikon) und der E-Hinweis werden ausgeblendet, das HUD bleibt.

## Was auffällt (ehrlich)

- Alle Bilder zeigen einen frischen Spielstand auf Sequenz 9. Ein Bild mit höherer Sequenz, Gestalt oder einem Koop-Kampf wäre stärker, braucht aber einen eigenen Aufbau in `szenen.mjs`.
- Nur ein Kampfbild. Ein zweiter Kampf (Wexmoor oder Dunscar, kein Boss mit Spoiler) wäre gut, sobald es dafür eine Szene gibt.
- Dunscar (05) ist mit den vielen Aushängen am Boden unruhig.

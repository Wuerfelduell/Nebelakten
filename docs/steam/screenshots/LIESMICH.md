# Steam-Screenshots K1–K3 (16.12.2026)

Echte Spielbilder in 1920 × 1080 mit HUD und Menüs, aufgenommen per Skript aus dem aktuellen Build (Stand nach NZ, PR #350). Steam verlangt mindestens 5; die ersten 4 erscheinen ohne Klick auf der Shopseite. Reihenfolge = Upload-Reihenfolge.

| Nr. | Datei DE / EN | Zeigt | Kapitel |
|---|---|---|---|
| 01 | `de/01_starling_boss.png` / `en/01_starling_boss.png` | Bosskampf gegen Professor Starling in der Sternwarte, Ausweichen im richtigen Moment | K1 |
| 02 | `de/02_notizbuch_schluss.png` / `en/02_notebook_conclusion.png` | Notizbuch: zwei Hinweise ergeben „Kein Unfall“, Stempel „Spur bestätigt“ | K1 |
| 03 | `de/03_kampf_menue.png` / `en/03_combat_menu.png` | Rundenkampf im Lagerhaus mit Kampfmenü, Leben, Nerven, Konzentration | K1 |
| 04 | `de/04_gespraech_greta.png` / `en/04_dialogue_greta.png` | Gespräch mit Greta, Antwortmöglichkeiten | K1 |
| 05 | `de/05_wexmoor_bahnhof.png` / `en/05_wexmoor_station.png` | Bahnhof Wexmoor mit Dampflok | K2 |
| 06 | `de/06_dunscar_kalkmarkt.png` / `en/06_dunscar_limemarket.png` | Kalkmarkt von Dunscar | K3 |
| 07 | `de/07_extra_wexmoor_regen.png` / `en/07_extra_wexmoor_rain.png` | Zusatz: Oberstadt von Wexmoor im Regen | K2 |

Die englische Shopseite bekommt die `en/`-Bilder (Steamworks: Screenshots je Sprache), sonst gelten die deutschen für alle.

## Neu aufnehmen

```sh
npm run build
node tools/steam/screenshots.mjs                 # alle Trailer-Szenen, je 6 Kandidaten, deutsch
node tools/steam/screenshots.mjs --sprache en --nur starling,greta --bilder 8
```

Kandidaten landen in `steam-screenshots/<sprache>/<szene>_<n>.png` (nicht im Repo). Szenen und Aufbau kommen aus `tools/trailer/szenen.mjs`, so bleiben Trailer und Screenshots gleich. Meldungen (Zeitung, Lexikon) und der E-Hinweis werden ausgeblendet, das HUD bleibt.

## Was auffällt (ehrlich)

- Alle Bilder zeigen einen frischen Spielstand auf Sequenz 9. Ein Bild mit höherer Sequenz, Gestalt oder Koop-Kampf wäre stärker, braucht aber einen eigenen Aufbau in `szenen.mjs`.
- Starling wirkt im Kampf etwas grober gepixelt als der Ermittler (einheitliche Kampfskala 1,5). Wenn das stört, ist 03 (Lagerhaus) das sicherere erste Bild.
- Dunscar (06) ist mit den vielen Aushängen am Boden unruhig. Ein Kampf oder Ort aus K3 mit mehr Stimmung wäre besser, sobald es dafür eine Szene gibt.
- Koop ist nicht als eigener Screenshot dabei: Am Kanal sieht man zwei kleine Figuren, das liest sich bei Shopgröße nicht.

# Fortsetzung: 43 fehlende Motive

Dieses ZIP enthält **157 tatsächlich fertiggestellte PNG-Assets**. Geplant sind 200; **43 Motive fehlen noch**, weil der Bilddienst während der Generierung sein Nutzungslimit gemeldet hat (`image_gen usage_limit_reached`). Die fehlenden Motive sind keine Platzhalter im Bilderordner.

| Bereich | Fertig | Fehlt | Ziel | PNG-Format |
| --- | ---: | ---: | ---: | --- |
| Inventar-Icons | 84 | 16 | 100 | 32 × 32 px |
| Umgebungsobjekte | 43 | 17 | 60 | 64 × 64 px |
| NPC-Porträts | 30 | 10 | 40 | 64 × 64 px |
| **Gesamt** | **157** | **43** | **200** | Transparente PNGs |

Der Bilddienst nennt als Zeitpunkt für das Zurücksetzen des Limits **1. Dezember 2026, 12:05:53 Uhr (Europe/Vienna, MEZ)**. Eine Fortsetzung wurde nicht automatisch eingeplant.

## So wird das Pack vervollständigt

1. `FORTSETZUNG_43_MOTIVE.json` einlesen. Die Datei enthält ausschließlich die 43 fehlenden Motive samt vollständigen Einzelprompts, Zielmaßen, Dateipfaden und gemeinsamer Palette.
2. Nach Verfügbarkeit der Bildgenerierung genau diese Motive erzeugen: **ein Bildaufruf je Motiv**, echte Transparenz aktivieren. Bereits vorhandene Bilder nicht erneut generieren und nicht überschreiben.
3. Jedes Bild unter seinem angegebenen `file`-Pfad ablegen: Icons in `public/sprites/nb2/items/`, Objekte in `public/sprites/nb2/props/`, Porträts in `public/sprites/nb2/portraits/`. Auf die angegebenen 32 × 32 beziehungsweise 64 × 64 Pixel exportieren; harte Pixelkanten, binäres Alpha und die mitgelieferte 32-Farben-Palette beibehalten.
4. Manifest, Katalog, Promptdokumentation und Vorschau um die neuen Bilder ergänzen. PNG-Anzahl, eindeutige Dateinamen, Maße, Palette, Transparenz und vollständige Silhouetten prüfen. Erst bei 200 vorhandenen, gültigen PNGs als vollständiges 200er-Pack kennzeichnen.
5. Ein neues Download-ZIP erzeugen. **Keinen PR erstellen und keine Änderungen ins Dnd-Repo schreiben.**

Die fehlenden Katalognummern sind **85–100**, **144–160** und **191–200**. Die Nummerierung bleibt erhalten, damit die Fortsetzung exakt zum bisherigen Katalog passt.

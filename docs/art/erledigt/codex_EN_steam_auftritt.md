> **HOCHLADEN:** `steam-vorlagen.zip` · Projektordner: `codex-grok-prompts/pixel-art/vorlagen/steam-vorlagen.zip` · sonst nichts
> **CODEX-EINSTELLUNG:** großes Modell, Aufwand mittel (neues Schlüsselbild)
> **ABLAUF:** zuerst nur **Probe** (Teil A: `main_capsule.png`), dann stoppen und auf mein OK warten; danach Teil B (die übrigen 8 Bilder als Zuschnitte desselben Motivs)

# Paket EN: Steam-Auftritt (Schlüsselbild, Kapseln, Bibliothek)

Du hast keinen Zugriff auf das Spiel. Alles steht hier und in der Zip. **Liefere nur Bilder** (Abschnitt 4).

## 1. Das Schlüsselbild
Für die Steam-Seite des Spiels „Nebelakten“. Alle Bilder beruhen auf **einem Motiv** in Pixel-Art:

Nacht, dichter Nebel über einem Kanal in einer viktorianischen Industriestadt (eigene Welt: Gaslaternen, Rußziegel, Schmiedeeisen, Kapelle, Schornsteine). Vorn auf einer eisernen Brücke steht klein die **Ermittlerfigur**, von hinten bzw. halb seitlich: dunkler Mantel, Mütze, Umhängetasche, Laterne in der Hand, Aktenmappe mit Siegel unter dem Arm. Hinter der Stadt, **riesig im Nebel**, halb sichtbar eine mythische Gestalt mit Laternenkopf (Stimmung: `vorlagen/hg_battle_laterne.png`), ihr Amberlicht fällt durch den Nebel auf die Dächer. Lichter spiegeln sich im Wasser. Farben: Schieferblau, Nebelgrau, Rußbraun, Amber, ein Hauch Türkis. Melancholisch, geheimnisvoll, nicht blutig. Welt und Stimmung wie die Stadtbilder in `vorlagen/batch-titel-preview.png`.

**Text:** nur die Wortmarke `vorlagen/logo.png` / `logo_2x.png`, **unverändert** (nicht neu zeichnen, nicht umfärben, nur ganzzahlig skalieren, höchstens 1–2 px dunkle Kontur). Per Skript einsetzen, nicht vom Bildgenerator zeichnen lassen. Keine weiteren Texte (kein Untertitel, kein „Early Access“, keine Bewertungen).

## 2. Dateien
Motiv in der **Grundgröße** bauen, dann **nur ganzzahlig** Nearest Neighbor hochskalieren.

| Datei | Steam-Größe | Grundgröße × Faktor | Wortmarke | Inhalt |
|---|---|---|---|---|
| `main_capsule.png` | 1232×706 | 616×353 ×2 | ja | ganzes Schlüsselbild (Probe) |
| `header_capsule.png` | 920×430 | 460×215 ×2 | ja, groß | Brücke + Gestalt im Nebel |
| `small_capsule.png` | 462×174 | 231×87 ×2 | ja, füllt fast die Fläche | nur Nebel und Licht |
| `vertical_capsule.png` | 748×896 | 187×224 ×4 | ja, oben | Hochformat: Gestalt oben, Ermittler unten |
| `page_background.png` | 1438×810 | 719×405 ×2 | nein | ohne Figur, dunkel, ruhig, Mitte frei |
| `library_capsule.png` | 600×900 | 200×300 ×3 | ja | Hochformat, eigener Zuschnitt |
| `library_hero.png` | 3840×1240 | 480×155 ×8 | nein | Stadtpanorama mit Gestalt, Wichtiges in der mittleren Hälfte |
| `library_logo.png` | 1280×720 | 320×180 ×4 | nur Wortmarke | **transparenter Grund** (Alpha 0/255), kleines Laternenlicht oder Nebelband |
| `community_icon.png` | 184×184 | 46×46 ×4 | nein | `vorlagen/emblem.png` vereinfacht, kräftig lesbar |

Regeln: harte Pixel, keine Verläufe, kein Anti-Aliasing, max. 48 Farben je Bild, nichts Wichtiges in den äußeren 5 %, keine Anleihen an bestehende Spiele oder Marken.

## 3. Bild-Prompt (Grundgröße, main_capsule)
```
Pixel-art key art, 616x353 pixels, opaque background, crisp hard pixels, no gradients, no anti-aliasing. Night, dense fog over a canal in an original Victorian-era industrial city: gas lamps, soot-stained brick, wrought-iron railings, a chapel spire and factory chimneys. In the foreground on a small iron bridge a small investigator seen from behind and slightly to the side: dark long coat, flat cap, satchel, a lantern in hand, a sealed case file under the arm. Behind the rooftops, huge and half-hidden in the fog, a mythical figure with a lantern for a head; its amber light falls through the fog onto the city. Lights reflect in black water. Muted slate blue, fog grey, soot brown, warm amber, a faint turquoise. Upper third calm for the logo. No text.
```

## 4. Lieferung: eine Zip `steam.zip`
Die 9 Bilder plus `uebersicht.png` (alle verkleinert auf einer Seite). Vorher selbst prüfen: exakte Maße, Hochskalierung exakt ganzzahlig, ≤ 48 Farben, `library_logo.png` Alpha binär mit transparentem Rand, Wortmarke nur wo „ja“.

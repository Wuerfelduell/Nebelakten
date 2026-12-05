# EL Echo — offener Entwurf

## Vorhanden

- `public/sprites/battle/hg_battle_echo_s1.png`: 576×576, 6×6 Zellen à 96 px. Reihen: idle, attack1, attack2, special, hurt, defeated.
- `public/sprites/ui/hg_zug_echo_s1.png`: 32×32. Technischer Ausschnitt aus dem neuen Battle-Bild mit Gesicht, offener Glockenkrone, Spiralansatz und Brustlicht.
- Rohquelle `raw/battle_source.png`, tatsächlicher Icon-Ausschnitt `raw/ui_crop_source.png` und aus der ersten generierten Variante entnommene Schließ- und Zerfallsposen in `raw/special_*_source.png` und `raw/defeated_*_source.png`.
- `cell-replacements.json` dokumentiert den technischen Austausch der Battle-Zellen 18/19 mit den echten generierten Schließposen sowie 31/32 mit sichtbarem Glockenzerfall. Alle anderen sichtbaren Pixel bleiben unverändert.
- `preview.png`: aktuelle Seq 3 neben neuer Seq 1, Zugbild sowie vollständige Special- und Niederlagereihe. Das fehlende Kartenblatt ist klar markiert.
- `silhouetten.png` und `verification.json`: dokumentierter Vergleich der unverzerrten Alpha-Masken.

## Fehlt

Das Kartenblatt `public/sprites/characters/hg_form_echo_s1.png` ist **nicht vorhanden**. Es wurde kein altes Blatt umbenannt und keine gespiegelte Front als Rücken ausgegeben.

Der Imagegen-Aufruf für das Kartenblatt und der separate Icon-Aufruf wurden sofort mit HTTP 429 `usage_limit_reached` abgewiesen. Das Tool meldete ein Tageslimit des Pro-Plans und den Reset-Zeitpunkt 1796123154 (Unix). Die exakten Aufträge stehen in `failed-generation-requests.json` und `prompts.txt`. Ein CLI/API-Fallback wurde nicht versucht, da der Imagegen-Skill dafür eine ausdrückliche Autorisierung voraussetzt.

## Konkrete Fortsetzung

1. `raw/battle_source.png` und die aktuelle Seq-3-/Seq-4-Materialvorlage ansehen. Die überholte alte Seq 2 aus `main` weiterhin nicht verwenden.
2. Den gespeicherten `echo_char_prompt` mit dem eingebauten Imagegen-Werkzeug ausführen. Vorlage ist die erste Idle-Zelle der neuen Battle-Rohquelle. Ziel: 4×4 Zellen à 32×48, Gesamtgröße 128×192; Reihen unten, links, rechts und **echte Rückseite**. Jede Reihe enthält vier ruhige Atemframes, Fußlinie y=46. Die Rückseite darf weder Gesicht noch Brustkern zeigen.
3. Rein technisch zuschneiden und mit Nearest Neighbour verkleinern. Alpha muss binär sein, Palette höchstens 32 Farben, Umriss 1 px dunkelblau; die Zellränder bleiben frei. Keine neue Körperzeichnung per Code.
4. Die vier Richtungen visuell prüfen und danach den gemeinsamen Validator ausführen: `verify_el.py echo --root <Ausgabepfad> --reference-root <Repo> --write`. Erst nach Ergänzung und Prüfung des Kartenblatts darf das Paket als vollständig bezeichnet werden.
5. Die vorhandenen Spezial- und Niederlagesequenzen bewahren. Die echte Schließbewegung, klare Menschphase 20/21, beide Entfaltungsringe, abbrechenden Glockenstücke und das kniende Endbild mit Licht sind vorhanden. Nur das Kartenblatt muss noch ergänzt werden.
6. Den IoU-Wert ehrlich mit unverzerrten 96-px-Zellen und gleicher Registrierung dokumentieren. Das Ziel ist kein Anlass, die Anatomie nur für die Messung zu verformen.

## Bekannte Abweichungen

Das IoU-Ziel unter 0,45 wird nicht erreicht. Dies ist neben dem fehlenden Kartenblatt auch in `qa.json` offengelegt. Schließbewegung und Kronenzerfall wurden bereits mit passenden gezeichneten Posen aus der ersten Variante verbessert.

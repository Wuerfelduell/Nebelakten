# EL · Uhr — Fortsetzung

Grundlage: [Originalprompts](prompts.txt), [Prüfung](verification.json), [Produktionsbefunde](qa.json) und [aktueller Paketstand](README.md).
Gestalt bleibt ein lebendes Wesen: ruhig aufrecht, hoch, beinahe symmetrisch, Licht von innen in Amber und Beinweiß; Türkis nur am feinen Rand. Krone und Kranz wachsen aus Kopf und Rücken.

## Noch zu erledigen

- Silhouette künstlerisch überarbeiten: IoU 0.491532 verfehlt das Ziel < 0,45. Fläche mindestens wie Seq 3 (3239 px) bewahren; derzeit EL 4071 px. Keine Streckung oder Verschiebung allein für den Messwert.
- Neues Kartenblatt `public/sprites/characters/hg_form_sq_uhr_s1.png` erzeugen: 128×192, 4×4 Zellen à 32×48, Reihen unten/links/rechts/echter Rücken, je vier Atemframes, Fußlinie y=46. Das erhaltene ältere Branch-Blatt ist keine neue Lieferung.
- Special-Zellen 18/19 (nullbasiert): Den Zahnradkranz sichtbar um den Körper legen. In 22/23 einen großen ruhigen Lichtring zeigen; bislang sitzt er in 22 nur oben, 23 fällt bereits in idle zurück.

## Ausführung und Prüfung

Nach wieder verfügbarer Bildgenerierung die gespeicherten Prompts mit den vorhandenen neuen Rohquellen und Seq-3-/Seq-4-Materialreferenzen weiterverwenden. Keine neuen Wesen per Code zeichnen; die alte Seq 2 aus main bleibt als Vorlage ausgeschlossen.
Ergebnis visuell gegen Motiv, Körper, Special-Menschphase und knienden Schlussmenschen prüfen. Nur technische Zuschnitte/Nearest-Neighbour-Exporte; PNG mit binärem Alpha, höchstens 32 Farben und dunkelblauem Umriss. Battle 576×576 mit 6×6 Zellen à 96×96; UI 32×32. Danach Vorschau, Silhouetten und Validator aktualisieren.
Gemeldeter Blocker: Weitere Bildaufträge dieser Serie wurden mit HTTP 429 `usage_limit_reached` abgewiesen. Gemeldeter Reset: **1. Dezember 2026, ca. 12:06 Europe/Vienna** (11:05:54 UTC); das ist keine Zusage automatischer Fortsetzung.
Der Pfad bleibt bis zur tatsächlichen Nacharbeit und erneuten Prüfung Draft.

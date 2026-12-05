# EL · Maske — Fortsetzung

Grundlage: [Originalprompts](prompts.txt), [Prüfung](verification.json), [Produktionsbefunde](qa.json) und [aktueller Paketstand](README.md).
Gestalt bleibt ein lebendes Wesen: ruhig aufrecht, hoch, beinahe symmetrisch, Licht von innen in Amber und Beinweiß; Türkis nur am feinen Rand. Krone und Kranz wachsen aus Kopf und Rücken.

## Noch zu erledigen

- Silhouette künstlerisch überarbeiten: IoU 0.522242 verfehlt das Ziel < 0,45. Fläche mindestens wie Seq 3 (3275 px) bewahren; derzeit EL 3432 px. Keine Streckung oder Verschiebung allein für den Messwert.
- Special-Zellen 18/19 (nullbasiert): Den Reif geschlossener Masken sichtbar von Kopf/Schultern um den Leib legen; bisher bleiben die Masken weitgehend oben. Die vorhandenen Menschphasen 20/21 und Entfaltungsringe bewahren.

## Ausführung und Prüfung

Nach wieder verfügbarer Bildgenerierung die gespeicherten Prompts mit den vorhandenen neuen Rohquellen und Seq-3-/Seq-4-Materialreferenzen weiterverwenden. Keine neuen Wesen per Code zeichnen; die alte Seq 2 aus main bleibt als Vorlage ausgeschlossen.
Ergebnis visuell gegen Motiv, Körper, Special-Menschphase und knienden Schlussmenschen prüfen. Nur technische Zuschnitte/Nearest-Neighbour-Exporte; PNG mit binärem Alpha, höchstens 32 Farben und dunkelblauem Umriss. Battle 576×576 mit 6×6 Zellen à 96×96; UI 32×32. Danach Vorschau, Silhouetten und Validator aktualisieren.
Gemeldeter Blocker: Weitere Bildaufträge dieser Serie wurden mit HTTP 429 `usage_limit_reached` abgewiesen. Gemeldeter Reset: **1. Dezember 2026, ca. 12:06 Europe/Vienna** (11:05:54 UTC); das ist keine Zusage automatischer Fortsetzung.
Der Pfad bleibt bis zur tatsächlichen Nacharbeit und erneuten Prüfung Draft.

# Abnahme für jeden Codex-PR

Ein PR gilt nur als erledigt, wenn diese Punkte im PR stehen. Ohne sie wird er nicht geprüft.

1. **Nur die genannten Dateien** sind geändert/angelegt (`git diff --stat` in die PR-Beschreibung).
2. **Grafik:** `python3 tools/codex/pruefen.py <AUFTRAG-ID>` laufen lassen. Es misst alle geänderten PNGs (Größe, Farben, Alpha 0/255, Figurhöhe je Zelle, bei überschriebenen Dateien den Anteil geänderter Pixel gegen `main`) und schreibt `docs/art/vergleich_<AUFTRAG-ID>/pruefung.txt` + `tafel.png` (ALT links, NEU rechts). Beides committen.
   - Überschriebene Dateien brauchen ≥ 40 % geänderte deckende Pixel, sonst gilt die Datei als nicht neu gezeichnet.
   - Alpha nur 0 oder 255 (außer der Auftrag sagt etwas anderes).
3. **Zusätzliche Tafel**, wenn der Auftrag eine verlangt (z. B. Vergleich mit dem Kampfblatt).
4. **Code/Daten:** `npm test` grün; Ergebniszeile (`# pass … # fail 0`) in die PR-Beschreibung.
5. **Texte:** Liste der geänderten Schlüssel/Dateien; deutsche Texte duzen; Begriffe nach `src/i18n/GLOSSAR.md`.
6. Kurze Antwort auf Deutsch: welche Dateien, was offen blieb (ehrlich, nichts als fertig melden, was es nicht ist).

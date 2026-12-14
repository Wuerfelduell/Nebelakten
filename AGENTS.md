# Regeln für Codex (Nebelakten)

Nebelakten ist ein 2D-Pixel-Mystery (Phaser 3, Vite, Browser + Steam-Exe), viktorianisch-okkult, eigene Welt. Sprache im Spiel: Deutsch (immer duzen) + Englisch.

## Tokens sparen: nur gezielt lesen
- Lies NUR die Dateien, die der Auftrag nennt, plus die eine passende Regeldatei:
  - Grafik: `docs/codex/STIL.md`
  - Code/Daten: `docs/codex/CODE.md`
  - Texte/Übersetzung: `docs/codex/TEXT.md`
  - Neue Grafik ins Spiel bringen: `docs/codex/EINGANG.md`
  - Abnahme (immer): `docs/codex/ABNAHME.md`
- Kein Durchsuchen des ganzen Repos, kein Lesen von `src/world/assets.js` (4000 Zeilen) oder alter Prompt-/Art-Ordner (`docs/art/`, `docs/archiv/`), außer der Auftrag nennt eine Stelle.
- Fang sofort an, keine Rückfragen. Antwort am Ende kurz auf Deutsch: welche Dateien im PR sind.

## Nie anfassen (außer der Auftrag erlaubt es ausdrücklich)
`src/core/kampfWerte.js`, `src/core/Combat.js`, `src/core/GameState.js` (Spielstand-Format), `src/world/assets.js`, `src/net/`, `package.json`, `package-lock.json`, `desktop/`, `.github/`, vorhandene Tests (nie abschwächen, nie überspringen).
Keine Regel-, Balance- oder Story-Änderungen in Kapitel 1–3 (Playtest läuft).

## Lieferung
- EIN Pull Request je Auftrag, Branch `art/<auftrag-id>-<stichwort>` (Grafik) bzw. `codex/<auftrag-id>-<stichwort>` (Code/Text), Ziel `main`.
- Neue Grafik wird über `src/data/codex/<AUFTRAG-ID>.js` eingetragen (EINGANG.md), nie in assets.js.
- Steht im Auftrag „ACHTUNG – nicht erledigt, auch wenn die Dateien existieren“: Vorhandene Dateien sind abgelehnt. „Ist schon fertig“ ist dann keine gültige Antwort.
- `npm test` muss grün sein, wenn Code oder `src/data/` geändert wurde.

## Bekannte Absicht (bitte nicht als Fehler melden)
- **Sieben vs. zehn Pfade:** Sabeth Orr nennt „sieben Pfade“, im Shop (Kittering/Nell) liegen vorerst alle zehn. Waage, Moor und Uhr werden später aus dem Shop genommen (Seb, 10.12.). Stellen: `src/data/dialogues/nachtmarkt.json` (paths), `src/data/sequenzen.js`, `src/core/Einstiegstipps.js`.

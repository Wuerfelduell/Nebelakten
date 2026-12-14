# Code-Aufträge (für Codex)

Stack: Phaser 3.90, Vite 6, reines JS (ES-Module), Tests mit `node --test` (`npm test`, ~2300 Tests, ~2 min). Einzeltest: `node --test tests/<datei>.test.js`.

## Grundregeln
- Nur Dateien ändern, die der Auftrag nennt. Neues bevorzugt in NEUEN Dateien (eigenes Modul, eigener Test `tests/codex_<auftrag>.test.js`).
- Nie ändern: siehe AGENTS.md (Kampfwerte, Combat, Spielstand-Format, assets.js, Netz, Pakete, desktop/, CI).
- Keine neuen npm-Pakete.
- Keine Regel-, Balance- oder Storyänderungen in Kapitel 1–3 (Playtest läuft). Berichte/Prüfungen dürfen alles lesen, ändern aber nichts außer ihrem Bericht.
- Texte, die Spieler sehen: Deutsch + Englisch (docs/codex/TEXT.md).
- Prüf-/Berichtsaufträge: Ergebnis als `docs/qa/codex_<AUFTRAG-ID>.md` mit Belegen (Datei:Zeile, Spielschritte), Funde nach Blocker / Verwirrung / Kleinigkeit sortiert. Nichts „reparieren“, wenn der Auftrag nur einen Bericht will.

## Nützliche Werkzeuge im Repo
- `npm run build`, `npx vite --port 5179` (Spiel lokal), Testmodus im Spiel: Startseite mit `?testmodus=1` bzw. localhost.
- Durchspiel: `npm run durchspiel:node` (K1–K7 ohne Browser), `npm run spielerbot`, `npm run rauchtest`.
- Look-Sonde (Grafik im Spiel ablaufen): `node tools/look/sonde.mjs` nach `npm run build`.

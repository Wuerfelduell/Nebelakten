# Texte und Übersetzung (für Codex)

## Deutsch (Spieltexte)
- Im Spiel wird IMMER geduzt, von allen Figuren (auch Starling, Behörden). Keine Sie-Anrede.
- Begriffe: „Pfadgänger“ (nie „Beyonder“), Pfad, Sequenz, Halbgott (Seq 4), Engel (Seq 2). Lebende Sequenz-1-Wesen gibt es nur drei: Starling, Ismay, die Spielfigur.
- Ton: knapp, viktorianisch-nüchtern, düster, kein Humor auf Kosten der Stimmung. Keine Spieltipps im Fließtext (Tipps gibt nur Inspektorin Marlowe).
- Keine Begriffe/Namen aus fremden Werken (Lord of the Mysteries u. a.).

## Englisch
- Wörterbuch: `src/i18n/en/<bereich>.json`, flach: `"deutscher Originaltext": "English text"`. Der Schlüssel ist der deutsche Text exakt (Zeichen für Zeichen, inkl. Anführungszeichen „…“ und Leerzeichen).
- Je Auftrag EINE neue Datei `src/i18n/en/codex_<AUFTRAG-ID>.json` anlegen statt vorhandene zu ändern (vermeidet Konflikte). Vorhandene Einträge nur ändern, wenn der Auftrag es sagt.
- Begriffe nach `src/i18n/GLOSSAR.md` (Pathwalker, path, sequence, health, nerves, unrest, focus, Spirit Sight …). Britisches Englisch (harbour, colour).
- Platzhalter wie `{name}`, `{n}` unverändert übernehmen. Gleiche Länge anstreben (Kästen sind schmal).
- Fehlende Texte findet `node tools/i18n-sichtbar.mjs` (braucht laufendes `npx vite --port 5179`) bzw. `node tools/i18n-extract.mjs`.

## Prüfen
`npm test` grün. In die PR-Beschreibung: Anzahl neuer Einträge, Bereich, Stichproben (5 Zeilen DE → EN).

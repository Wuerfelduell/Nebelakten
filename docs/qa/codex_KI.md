# KI – Deutsche Textprüfung Kapitel 4–7

Stand: 09.12.2026 · Basis: `ecbfbb9a007f4aa5de773a92daa21a305e39b8cc`

## Umfang und Prüfstatus

- Gelesen: `AGENTS.md`, `docs/codex/TEXT.md`, `docs/codex/ABNAHME.md`, `src/i18n/GLOSSAR.md`.
- Dateiauswahl über GitHub-Code-Suche nach Calderwick, Briarholt, Himmelsstadt und Varrowmouth, begrenzt auf `src/data/`, und Verzeichnislisten der Kapitelpakete. Ersatz für das hier nicht ausführbare lokale `rg -l`; der Suchindex ist kein garantierter vollständiger Ersatz.
- Untersucht: die nichtleeren Dateien der Pakete `k4_akte`, `k4_nebenquests`, `k4_orte`, `k5_akte`, `k5_nebenquests`, `k5_orte`, `k6_akte`, `k6_figuren`, `k6_gegner`, `k6_orte`, die kapitelbezogenen JS-Dateien und weitere Treffer aus der Ortsnamensuche. Die internen `k6_*`-Pakete enthalten Varrowmouth (Kapitel 7); ein `k7_*`-Paket war in der Verzeichnisliste nicht vorhanden. Himmelsstadt insbesondere in `aufstieg.js` und `zweiterAufstieg.js`.
- Zeichenketten auf Wortdopplungen, ausgewählte häufige Tippfehler, Anführungszeichen, Beyonder und mögliche förmliche Anrede untersucht. Treffer im Kontext bewertet; zentrale Handlungs-/Kampftexte zusätzlich gelesen. Keine lückenlose manuelle Rechtschreib- oder Storyprüfung sämtlicher Sätze: weitere Fehler sind möglich.
- Umfang der Änderungen: **1 deutsche Textstelle, 1 umgestellter englischer Schlüssel, 0 neue Übersetzungen**. Keine Änderungen an Inhalt, Namen, Zahlen, IDs, Spielregeln oder Balance.

## Alle Änderungen alt → neu

| Kapitel | Datei / Stelle | Alt | Neu | Kategorie |
| --- | --- | --- | --- | --- |
| 6, Himmelsstadt | `src/data/zweiterAufstieg.js:214`, `K6_STARLING.intro` | „Sie haben die Leitung abgedreht“ | „Du hast die Leitung abgedreht“ | Sie-Anrede an den Spieler |

Das ist der Basistext des Kampfintros; `src/data/starlingBogen.js` überschreibt ihn später mit einer bereits geduzten, inhaltlich erweiterten Fassung. Nur der alte Basistext wurde korrigiert, nicht die erweiterte Fassung.

### Englischer Wörterbuchschlüssel

`src/i18n/en/zweiter_aufstieg.json`: genau ein vorhandener Schlüssel umgestellt; der Auftrag erlaubt ausdrücklich die Änderung der vorhandenen Wörterbuchdatei. Der vollständige Schlüssel einschließlich Zeilenumbrüchen und aller anderen Zeichen bleibt bis auf die obige Anrede identisch.

Unveränderter englischer Satz: “You've cut off the supply,” he says. “Of course. My best investigator.”

- Alter Schlüssel genau einmal vorhanden, neuer Schlüssel vorher nicht vorhanden.
- JSON vor und nach der Änderung parsebar; Anzahl der Einträge unverändert.
- Alle englischen Werte einschließlich des Wertes zum umgestellten Schlüssel unverändert.
- Neuer vollständiger deutscher Schlüssel stimmt mit dem geänderten Basisintro überein.

In den ausgewerteten übrigen Mustertreffern keine weiteren eindeutigen, auftragskonformen Änderungen vorgenommen. Insbesondere keine technischen Identifikatoren mit Beyonder umbenannt.

## Bewusst nicht geändert (keine Fehler der Spieleranrede)

- `src/data/packs/k5_nebenquests/lesestuecke.json`, Eintrag 13: „Ihre Behandlung ist abgeschlossen“ und „Welches Vertrauen meinen Sie?“ sind ein Klinikschreiben an eine Patientin bzw. deren Randnotiz an die Verwaltung, keine Sie-Anrede an den Spieler.
- `src/data/packs/k6_akte/dialogues.json`, `k6_rat_6_antwort3`: „Ihre Namen gehören in ein Gedächtnis, nicht in eine Schranke“ bezieht sich auf die Toten (vorangehende Spielerfrage).
- `src/data/packs/k6_akte/`, `k6_figuren/` und andere Koop-Texte: „Ihr beide“, „Ihr teilt die Last“ usw. bezeichnen mehrere Personen und bleiben erhalten.
- `src/data/calderwickStory.js`: „die die Abtrünnigen erledigen“ und „eine Zeugin, die die Kisten gesehen hat“ sind Relativpronomen plus Artikel, keine versehentliche Wortdopplung.

## Inhaltlich unklare oder widersprüchliche Stellen (nur Befunde)

| Kapitel | Fundstelle | Befund / Frage |
| --- | --- | --- |
| 6 | `src/data/zweiterAufstieg.js:208–209, 303`; `src/data/starlingBogen.js`, `applyThron` und `k6Gestalt` | Starlings Basisbegegnung hat `tier_seq: 2`, aber das Fallbuch nennt Sequenz 1 und die überschreibende Intro-Fassung ausdrücklich „Erzengel“. Die Gestalt übernimmt den Basisdatensatz. Ist der Kampfwert eine bewusst abgeschwächte Kampfklassifizierung oder ein veralteter Rang? Nicht geändert. |
| 6 | `src/data/zweiterAufstieg.js:93` | Mira sagt „Ich fiel als Halbengel des Fadens.“ Die sonstige Benennung im Kapitel unterscheidet Heilige (Seq 3) und Engel (Seq 2). Ist „Halbengel“ ein beabsichtigter weiterer Titel oder ein alter Begriff? Nicht geändert, da es eine inhaltliche Begriffsentscheidung wäre. |

Kein Befund zum internen Namen der Varrowmouth-Pakete: Die Abweichung zwischen Kapitel 7 und den IDs `k6_*` ist in `varrowmouth.js` ausdrücklich dokumentiert. Der in `briarholtStory.js` noch vorhandene Platzhalter „(Der zweite Aufstieg ist noch nicht gebaut.)“ wird in `zweiterAufstieg.js:325` ersetzt und ist deshalb nicht ohne Laufzeitprüfung als sichtbarer Fehler zu werten.

## Abnahme / offene Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Exakter Schlüsselabgleich / JSON / unveränderte englische Werte | Bestanden (statisch am geänderten Wörterbuch) |
| `npx vite --port 5179` + `node tools/i18n-sichtbar.mjs` | Nicht ausgeführt: kein lokaler Repo-Checkout; DNS-Auflösung von github.com schlug fehl. GitHub-Dateizugriff über die Verbindung möglich. **0 fehlende Texte nicht bestätigt.** |
| `npm test` | Nicht ausgeführt (gleicher Blocker). |

Die Laufzeit-Abnahme steht aus. Der Bericht ist eine dokumentierte Teilprüfung, kein Nachweis einer vollständigen Textabnahme.

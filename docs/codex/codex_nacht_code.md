# Codex über Nacht: fünf Code-Aufträge ohne Bilder (30.11.2026)

Jeder Block ist ein eigener, vollständiger Codex-Auftrag (alle Regeln stehen drin): Block kopieren, in einen neuen Chat einfügen, alle fünf dürfen gleichzeitig laufen. Jeder liefert genau einen PR. Claude prüft und mergt.

## 1 Fehlerjagd
```
Finde und behebe eindeutige Fehler im Spielcode unter src/.
Suche: Zugriffe auf möglicherweise undefined/null (z. B. Objekt aus einer Tabelle, das fehlen kann), Verweise auf IDs, die es nicht gibt (Gegner, Gegenstände, Aufträge, Karten, Sprite-Blätter, Texte), Funktionen, die nicht existieren, und Stellen, die beim Laden alter Spielstände werfen können.
Nur Fälle reparieren, bei denen der Fehler klar ist und die Lösung offensichtlich (z. B. fehlende Absicherung, Tippfehler in einer ID). Alles Unklare nicht ändern, sondern als Liste in die PR-Beschreibung schreiben (Datei, Zeile, was auffällt).
Für jede Reparatur nach Möglichkeit einen kleinen Test in tests/ ergänzen.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 2 Playtest: Fehlermeldung statt Einfrieren, kein Tränkeverlust beim Speichern im Kampf
```
Behebe zwei Punkte aus docs/playtest/fehlerliste-absturz-spielstand.md (M1 und M2):
M1: Es gibt keinen globalen Fehlerfang. Wirft der Spielcode mitten im Spiel, friert das Bild ohne Meldung ein. Baue in src/main.js window.onerror und unhandledrejection ein: die letzten 20 Fehler mit Ort, Karte und Kapitel im localStorage merken, eine kurze, gut lesbare Meldung im Spiel zeigen (z. B. „Ein Fehler ist aufgetreten. Dein Spiel wurde zuletzt um … gespeichert.“, mit Knopf zum Weiterspielen bzw. Neuladen) und den Fehler an die Playtest-Notiz hängen, wenn der Playtest-Modus (?playtest=1, src/ui/PlaytestUi.js) aktiv ist. Das Spiel darf durch die Meldung nicht selbst abstürzen.
M2: writeSave läuft alle 5 s (setInterval(writeSave, 5000) in src/main.js) auch während eines Kampfs. Schließt jemand den Tab im Kampf, ist ein Stand mit verbrauchten Tränken und weniger Leben gespeichert, der Kampf selbst aber nicht. Ändere es so, dass während eines laufenden Kampfs nicht automatisch gespeichert wird (der Autospeicher „Vor dem Kampf“ bleibt), und direkt nach Kampfende wieder normal gespeichert wird. Auch im Koop prüfen.
Für beides Tests in tests/ ergänzen.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 3 Englisch glätten
```
Prüfe die englischen Texte unter src/i18n/en/, vor allem die zuletzt geänderten Dateien (git log -- src/i18n/en/ der letzten zwei Wochen).
Glätte steife, wörtliche oder falsche Übersetzungen, Grammatik und Tippfehler, so dass es natürliches, stimmungsvolles Englisch für ein viktorianisch-okkultes Mystery-Spiel ist. Eigennamen, Platzhalter wie {name} oder {0}, Formatzeichen und Schlüssel bleiben genau gleich. Fehlende englische Texte, die auf Deutsch existieren, ergänzen.
Am Deutschen nichts ändern. Begriffe nach src/i18n/GLOSSAR.md.
Liste in der PR-Beschreibung die 20 wichtigsten Verbesserungen (vorher → nachher).
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 4 Leistung und Ladezeit
```
Finde und behebe Leistungsprobleme beim Laden und im Spiel.
Prüfe: sehr große Dateien unter public/ (PNG, Audio, JSON), doppelte oder nie benutzte Assets (Dateien, die nirgends in src/ oder in den Manifesten public/sprites/manifest-*.json vorkommen), Assets, die schon beim Start geladen werden, obwohl sie erst in späteren Kapiteln gebraucht werden, und teure Schleifen in update()-Funktionen.
Ungenutzte Dateien NICHT löschen, sondern in der PR-Beschreibung auflisten (Pfad, Größe). Ändern darfst du: verlustfreies Verkleinern großer PNGs (Pixel müssen identisch bleiben), späteres Laden von Assets für spätere Kapitel, klare Doppelarbeit im Code.
Miss vorher und nachher (z. B. Summe der beim Start geladenen Bytes, Dauer von npm run build) und schreib die Zahlen in die PR-Beschreibung.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 5 Tests für Speichern, Laden und Kapitelübergänge
```
Ergänze Tests in tests/ (node --test) für:
- Speichern und Laden: ein Spielstand in jedem Kapitel (K1 bis K7) wird gespeichert, als JSON-Text neu geladen und ist danach gleich (Sequenz, Pfad, Inventar, Aufträge, Kapitel, Geld, Unruhe). Vorbild: tools/durchspiel/speichertest.mjs und tests/alte_spielstaende.test.js.
- Alte Spielstände: Stände ohne neuere Felder laden ohne Fehler und bekommen sinnvolle Standardwerte.
- Kapitelübergänge: jeder Übergang K1→K2 … K6→K7 setzt die erwarteten Merker, und nach Speichern/Laden genau am Übergang geht es richtig weiter.
- Koop: Spieler 2 überlebt Speichern und Laden.
Nur Tests schreiben. Wenn ein Test einen echten Fehler zeigt: den Test mit „todo“ markieren und den Fehler in der PR-Beschreibung beschreiben, Spielcode nicht ändern.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

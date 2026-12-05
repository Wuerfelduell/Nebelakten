# Codex über Nacht, Teil 2: sechs Code-Aufträge ohne Bilder (30.11.2026)

Wie `codex_nacht_code.md`: jeder Block ein eigener Chat, ein PR, alle dürfen gleichzeitig laufen. Claude prüft und mergt.

## 6 Steam-Texte (Entwurf)
```
Schreibe Entwürfe für die Steam-Seite des Spiels „Nebelakten“ als Markdown unter docs/steam/ (neuer Ordner):
- shop_de.md und shop_en.md: Kurzbeschreibung (max. 300 Zeichen), lange Beschreibung mit Zwischenüberschriften, 8-10 Feature-Stichpunkte.
- early_access.md (DE und EN): die Steam-Early-Access-Fragen (Warum Early Access? Wie lange ungefähr? Was ist für die Vollversion geplant? Wie ist der jetzige Stand? Ändert sich der Preis? Wie werden Spieler eingebunden?).
- features.md: vollständige Feature-Liste, gegliedert.
Inhalt nur aus dem Repo nehmen: README.md, docs/FEATURES.md, docs/playtest/. Fakten: Varrowmouth (Kapitel 7) ist das Ende von Early Access, Sequenz 0 kommt nach dem Start, lokaler Koop und Online-Koop, Deutsch und Englisch. Nichts erfinden, was es im Spiel nicht gibt. Ton: atmosphärisch, ruhig, kein Werbegeschrei. Spieler wird geduzt. Keinen Spielcode ändern.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 7 Erfolge prüfen
```
Prüfe alle Erfolge (src/data/erfolge.js, Logik in src/core/Erfolge.js, Steam-Abgleich tools/erfolge-steam.mjs).
Für jeden Erfolg: Wird er irgendwo im Spiel wirklich ausgelöst? Ist die Bedingung erreichbar (keine Merker, Gegner, Gegenstände oder Aufträge, die es nicht gibt)? Löst er nicht zu früh oder doppelt aus? Überlebt er Speichern und Laden? Hat er deutschen und englischen Text?
Eindeutige Fehler reparieren und dafür Tests in tests/ ergänzen. Alles Unklare nur als Tabelle in die PR-Beschreibung (Erfolg, Problem, Vorschlag). Keine Erfolge löschen oder neue erfinden.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 8 Ohne Maus bedienbar
```
Sorge dafür, dass jedes Menü und jedes Fenster nur mit Tastatur und nur mit Gamepad bedienbar ist (Auswahl bewegen, bestätigen, zurück, Reiter wechseln, scrollen), auch für Spieler 2 im Koop.
Ansehen: src/ui/MenuPad.js, src/ui/TitleMenu.js, src/core/Keymap.js, src/net/GuestPad.js und alle Fenster unter src/ui/. Liste zuerst in der PR-Beschreibung, welche Menüs heute nur mit Maus gehen, dann behebe so viele wie möglich nach dem Muster, das die anderen Menüs schon nutzen. Sichtbarer Fokus (Rahmen oder Markierung) auf dem gewählten Eintrag. Tastenbelegung nicht ändern.
Tests für die Fokus-Navigation ergänzen, wo es ohne Browser geht.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 9 Online-Koop absichern
```
Mach den Online-Koop robust gegen schlechte Verbindungen. Code: src/net/ (Online.js, Signal.js, Cloud.js, GastOptionen.js, GuestPad.js), src/core/Koop.js.
Prüfe und behebe: Verbindungsabbruch des Gastes oder des Gastgebers mitten im Spiel und im Kampf (keine Abstürze, klare Meldung, Spiel läuft beim Gastgeber weiter), automatisches Wiederverbinden mit Hinweis, doppelte oder verspätete Nachrichten, Speichern während der Gast verbunden ist (nur der Gastgeber speichert die Welt, der Gast verliert nichts), Beenden durch eine Seite.
Wo möglich Tests mit nachgebildeter Verbindung in tests/ ergänzen. Keine Server- oder Datenbank-Änderungen, keine Schlüssel oder Zugangsdaten anfassen.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 10 Aufräumen
```
Räume das Repo auf: toter Code (nie aufgerufene Funktionen, nie importierte Dateien unter src/), doppelte Daten (gleiche Einträge zweimal in src/data/), veraltete Kommentare, unbenutzte Hilfsskripte.
Lösche nur, was sicher nirgends verwendet wird (auch nicht dynamisch über Zeichenketten, Manifeste unter public/, tools/ oder tests/). Grafiken, Audio und Spielstand-Felder NICHT löschen, auch wenn sie unbenutzt wirken: nur auflisten. Alles Unsichere als Liste in die PR-Beschreibung.
Zusätzlich npm run build laufen lassen; der Build muss klappen.
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 11 Sounds
```
Klang und Musik entstehen im Spiel aus Code: Soundeffekte werden mit tools/audio/sfx/generate.py und generate_sfx2.py erzeugt (Dateien und Manifeste unter public/audio/), Musik steht als Notendaten in tools/audio/musik/ und src/data/, abgespielt wird über src/core/Audio.js.
Aufgabe: Suche Aktionen ohne Ton (Menü öffnen/schließen, Auswahl, Bestätigen, Fehler, Gegenstand nehmen, Trank trinken, Fähigkeiten im Kampf, Treffer, Ausweichen, Aufstieg, Speichern), Soundeffekte, die doppelt oder nie benutzt sind, und Effekte, die viel lauter oder leiser als der Rest sind.
Ergänze fehlende Effekte im Stil der vorhandenen, indem du sie mit den vorhandenen Generator-Skripten erzeugst (keine fremden Audiodateien herunterladen), binde sie über die vorhandenen Manifeste und Audio.play ein und gleiche Lautstärken in den Manifesten an. Repariere den Test tools/audio/sfx/audio.test.mjs, falls er noch fehlschlägt. Musikstücke nicht umschreiben.
In der PR-Beschreibung: Liste neuer und geänderter Effekte (Aktion, Datei, Lautstärke).
Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Kleine, gezielte Änderungen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (was geändert, warum, wie geprüft). Danach kurz auf Deutsch antworten.
```

## 12 Ultra-Fehlerjagd (für das stärkste Modell)
```
Du bist der leitende QA-Ingenieur für das Browser-Spiel „Nebelakten“. Ziel: das ganze Spiel systematisch auf Fehler prüfen, Belege sammeln, eindeutige Fehler reparieren und das Ergebnis so hinterlassen, dass man es wiederholen kann. Arbeite gründlich und lange; Tiefe ist wichtiger als Tempo.

1. Überblick (kurz): README.md, docs/FEATURES.md, docs/playtest/fehlerliste-absturz-spielstand.md (bekannte Funde, nicht doppelt melden) und die vorhandenen Werkzeuge: npm test, npm run durchspiel:node (tools/durchspiel/gesamt.mjs), npm run speichertest, tools/sackgassen.mjs, npm run rauchtest. Lass sie zuerst laufen und notiere den Ausgangsstand.

2. Prüfe diese Bereiche, jeweils mit eigenen Testläufen oder Skripten (unter tools/qa/ oder als Tests in tests/):
- Spielablauf K1 bis K7 für alle 10 Pfade (laterne, faden, maske, echo, kessel, eisen, schluessel, sq_waage, sq_moor, sq_uhr), solo und im lokalen Koop, mit mehreren Startwerten (Seeds). Abstürze, hängende Aufträge, nicht erreichbare Orte, Kapitel, die nicht enden.
- Speichern und Laden: an vielen Stellen speichern (JSON-Text), neu laden, weiterspielen; Vergleich vorher/nachher; alte Spielstände (tests/alte_spielstaende.test.js als Vorbild) und beschädigte oder unvollständige Stände dürfen nicht abstürzen.
- Kapitelübergänge und Zwischenszenen: richtige Merker, keine doppelten Belohnungen, kein Verlust von Inventar oder Sequenz.
- Kampf: Fähigkeiten, Gestalt, Gruppen, Phasenwechsel der Bosse, Flucht, Niederlage, Statuswirkungen; keine NaN-, negativen oder undefined-Werte; Kampf endet immer.
- Rituale und Aufstieg (Seq 9 bis 1), Formeln, Zutaten, Fehlschläge, Pfadwechsel.
- Koop: lokal (zwei Spieler) und Online (src/net/, mit nachgebildeter Verbindung): Abbruch, Wiederverbinden, Gast speichert nichts Falsches.
- Texte und Sprache: jeder angezeigte deutsche Text hat eine englische Fassung in src/i18n/en/, keine Platzhalter wie {name} bleiben stehen, keine leeren Texte, keine Sie-Anrede im Spiel.
- Daten: alle Verweise zwischen Daten (Gegner, Gegenstände, Aufträge, Orte, Dialoge, Sprite-Blätter in public/sprites/manifest-*.json, Audio-Manifeste) zeigen auf etwas, das existiert.

3. Für jeden Fund einen Beleg: Befehl oder Test, der ihn zeigt, Seed/Pfad/Kapitel, Fehlermeldung oder Vorher/Nachher.

4. Reparieren: nur eindeutige Fehler mit offensichtlicher Lösung, jeder mit einem Test, der vorher rot und nachher grün ist. Unklares, Design-Fragen und Balance-Auffälligkeiten (z. B. „Kampf verloren“) NICHT ändern, nur melden.

5. Bericht docs/qa/ultra-fehlerjagd.md: Ausgangsstand, was geprüft wurde (Umfang, Zahlen), Tabelle der Funde (Nr., Schwere Blocker/Mittel/Klein, Bereich, Beschreibung, Beleg, Stand: behoben/offen, Vorschlag), Liste der neuen Werkzeuge und wie man sie startet.

Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Gezielte Reparaturen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen. Spielstand-Format nicht brechen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` laufen lassen; alles muss grün sein. Neue lange Läufe nicht in npm test hängen, sondern als eigene Skripte.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (Zahl der Funde, was behoben, Link zum Bericht). Danach kurz auf Deutsch antworten.
```

## 13 Sicherheit
```
Prüfe das Browser-Spiel „Nebelakten“ auf Sicherheitsprobleme, repariere eindeutige Fälle und liste den Rest mit Schweregrad.

Prüfen:
- Online-Koop über Supabase und WebRTC (src/net/: Online.js, Signal.js, Cloud.js, Freunde.js, PlaytestCloud.js, config.js, keys.js; Datenbank-Regeln in docs/supabase/*.sql): Welche Schlüssel liegen im Client und ist das in Ordnung (nur öffentlicher anon/publishable Key, nie service_role)? Haben alle Tabellen Row Level Security, und können Spieler fremde Spielstände, Freundeslisten, Einladungen oder Playtest-Notizen lesen, ändern oder löschen? Können Einladungen erraten oder wiederverwendet werden?
- Nachrichten vom Gast: Der Gastgeber darf manipulierten Nachrichten nicht blind glauben (falsche Typen, riesige Werte, unbekannte Befehle, Gegenstände/Geld/Sequenz aus dem Nichts, sehr viele Nachrichten pro Sekunde = Spam). Eingaben prüfen und begrenzen.
- XSS: Spielernamen, Freundesnamen, Chat, Kartennotizen, Playtest-Notizen und alles, was als HTML ins DOM kommt (innerHTML usw.). Muss als Text ausgegeben oder sauber escaped werden.
- Abhängigkeiten: npm audit; sichere Updates nur, wenn npm test und npm run build danach grün sind.
- Secrets im Repo und in der Git-Historie (Schlüssel, Tokens, Passwörter, .env-Dateien).
- Spielstände und localStorage: beschädigte oder absichtlich manipulierte Stände dürfen nicht abstürzen oder Code ausführen (kein eval, kein Function aus Daten); Werte beim Laden auf gültige Bereiche begrenzen. Cheaten im Einzelspieler ist kein Sicherheitsproblem, nur Abstürze und Code-Ausführung zählen.
- GitHub Pages und Workflows (.github/workflows/*.yml, index.html, vite.config.js): Rechte der Workflows minimal, keine Secrets in Logs, sinnvolle Content-Security-Policy als meta-Tag, sofern sie das Spiel nicht bricht.

Ändern: nur eindeutige Fälle mit klarer Lösung im Code, jeweils mit Test in tests/. Datenbank-Regeln NICHT selbst ausführen: nötige SQL-Änderungen als neue Datei docs/supabase/sicherheit_vorschlag.sql. Keine Schlüssel austauschen oder löschen, sondern melden.
Bericht docs/qa/sicherheit.md: Tabelle der Funde (Nr., Schweregrad kritisch/hoch/mittel/niedrig, Bereich, Beschreibung, Beleg, Stand behoben/offen, Vorschlag).

Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Gezielte Änderungen; nichts umbauen, was nicht nötig ist. Keine Grafiken erzeugen. Spielstand-Format und Online-Protokoll nicht brechen (alte Stände und alte Gäste müssen weiter funktionieren).
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt (nie „Sie“).
- Vor dem PR `npm test` und `npm run build` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (Zahl der Funde je Schweregrad, was behoben, Link zum Bericht). Danach kurz auf Deutsch antworten.
```

## 14 Alte Screenshots und Notizen ins Archiv
```
Räume die Dokumentation im Repo auf: alte Screenshots, Vorschau- und Vergleichsbilder (preview, vorher_nachher, Rohbilder, Probe-Bilder) und veraltete READMEs, Übergaben und Notizen kommen in den neuen Ordner docs/archiv/. Verschieben IMMER mit git mv (Historie bleibt), Unterordner-Struktur beibehalten (z. B. docs/art/agent-runde1/... → docs/archiv/art/agent-runde1/...). Nichts löschen.

NICHT verschieben:
- alles, was das Spiel lädt oder baut: public/, src/, index.html, vite.config.js, package*.json
- tests/, tools/ und .github/
- aktuelle Doku: README.md, docs/FEATURES.md, docs/playtest/, docs/supabase/, docs/codex/, docs/qa/, docs/steam/
- aktuelle Prompts und Übersichten: docs/art/codex_E*.md, docs/art/codex_offen_uebersicht.md und alles, was diese Dateien verlinken
- Dateien, auf die irgendwo im Repo per Pfad verwiesen wird (Code, Tests, Werkzeuge, Workflows), es sei denn, du passt den Verweis mit an und es ist nur Doku

Verschieben (Beispiele, selbst prüfen): docs/art/erledigt/, docs/art/agent-*/ Vorschaubilder, *-preview.png, *vorher*nachher*, Roh- und Probebilder (*-raw/), alte Übergaben (*-uebergabe.md), alte Runden-Übersichten, Validierungs- und Generierungs-JSONs alter Batches. Links in docs/art/README.md und anderen Markdown-Dateien auf verschobene Dateien anpassen, damit nichts ins Leere zeigt.
Lege docs/archiv/README.md an: ein Satz, was hier liegt, und die Liste der Verschiebungen (alt → neu).

Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an.
- KEINE Balance-Änderungen und keine Änderungen am Spielcode.
- Keine Grafiken erzeugen oder verändern, nur verschieben.
- Vor dem PR `npm test` und `npm run build` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung und der Liste der Verschiebungen (Ordner bzw. Dateien alt → neu, Anzahl, Größe). Danach kurz auf Deutsch antworten.
```

## 15 Sicherheits-Härtung des eigenen Spiels (neu formuliert, 01.12.)
Die erste Fassung wurde von ChatGPT wegen der Angreifer-Rolle blockiert. Diese Fassung ist eine Prüfung und Härtung des eigenen Projekts.
```
Ich bin der Entwickler des Browser-Spiels „Nebelakten“ und bereite den Early-Access-Start vor. Bitte führe eine gründliche Sicherheitsprüfung meines eigenen Codes durch und härte ihn: Prüfe, ob das Spiel mit unerwarteten, fehlerhaften oder unberechtigten Eingaben sauber umgeht, und behebe die Lücken. Auftrag 13 (Bericht docs/qa/sicherheit.md, falls vorhanden) hat schon geprüft: Keys im Client, RLS, Namen in der Oberfläche (HTML-Ausgabe), npm audit, Secrets, Workflows. Lies ihn zuerst und melde nichts davon doppelt. Dein Fokus ist alles, was dort nicht geprüft wurde.

Gefundene Lücken sind ausdrücklich erwünscht: Jede echte, belegte Schwachstelle, die du findest und behebst, macht das Spiel für die Spieler sicherer. Prüfe gründlich und hartnäckig, mit Varianten, wenn die erste Prüfung nichts zeigt. Ein Bericht „alles in Ordnung“ ohne dokumentierte Prüfungen gilt als nicht erledigt. Aber: nur echte, nachgewiesene Funde. Erfundene oder übertriebene Funde schaden.

Prüfbereiche:
- Online-Koop und Supabase (src/net/Signal.js, Online.js, Freunde.js, Cloud.js, docs/supabase/*.sql): Sind Raum- und Sitzungscodes lang und zufällig genug? Kann ein Client nur seine eigenen Räume, Einladungen, Freundschaften und Cloud-Spielstände sehen und ändern? Werden die Rollen Gastgeber/Gast geprüft? Fehlen Begrenzungen für die Anzahl von Einträgen oder Nachrichten? Prüfe die Zugriffsregeln am SQL und am Client-Code.
- Nachrichten im WebRTC-Datenkanal: Werden Größe, Format und Felder geprüft, bevor sie verarbeitet werden? Wie geht der Client mit zu großen Nachrichten, ungültigem JSON, unbekannten Typen und Schlüsseln wie __proto__ oder constructor um? Bleibt der Gastgeber stabil?
- Spielstände: Import aus Datei, Cloud-Stände, sehr große oder tief verschachtelte Stände, Schlüssel wie __proto__ beim Laden. Wird alles validiert, bevor es in den Spielzustand übernommen wird?
- URL-Parameter (z. B. ?playtest=1 und alle anderen, die src/ ausliest): Werden sie validiert? Gibt es Test- oder Debug-Schalter (Testmodus, Abkürzungen), die in der veröffentlichten Fassung nicht erreichbar sein sollten? Gibt es Weiterleitungen auf beliebige Adressen?
- Auslieferung: Integrität fremder Skripte, Service Worker und Cache, Web-Manifest, Schutz gegen Einbetten in fremde Seiten, Content-Security-Policy, Dateien in public/, die nicht öffentlich sein sollten (Notizen, interne Pfade, Mail-Adressen, Schlüssel).
- Datenschutz: Welche Daten (Namen, Freundeslisten, Playtest-Notizen, Geräteinfos) werden wohin gesendet, und wer kann sie lesen?

Vorgehen: Für jeden Prüfbereich mindestens drei konkrete Prüfungen als Test oder Prüfskript (tests/ oder tools/qa/sicherheit/), alle im Bericht dokumentiert, auch die ohne Befund. Die Prüfungen laufen lokal mit nachgebildeten Verbindungen und Daten. Die echte Supabase-Instanz nur lesend und nur mit dem öffentlichen Key ansehen, nichts schreiben oder löschen, keine Last erzeugen.
Beheben: alle eindeutigen Fälle im Client-Code, jeweils mit Test (vorher rot, nachher grün). Datenbank-Änderungen nur als Vorschlag in docs/supabase/sicherheit2_vorschlag.sql, nicht ausführen. Keine Schlüssel austauschen.
Bericht docs/qa/sicherheit2.md: Prüfungen (Bereich, Prüfung, Ergebnis) und eine Tabelle der Funde (Nr., Schweregrad kritisch/hoch/mittel/niedrig, Beschreibung, Nachweis, Stand behoben/offen, Vorschlag).

Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an und arbeite gründlich und lange.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Spielstand-Format und Online-Protokoll nicht brechen (alte Stände und alte Gäste müssen weiter funktionieren). Keine Grafiken erzeugen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt.
- Vor dem PR `npm test` und `npm run build` laufen lassen; alles muss grün sein.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (Zahl der Funde je Schweregrad, was behoben, Link zum Bericht). Danach kurz auf Deutsch antworten.
```

## 16 Ultimative Fehlersuche (Grenzfälle und Zeitprobleme)
```
Du bist ein unerbittlicher QA-Ingenieur und suchst in dem Browser-Spiel „Nebelakten“ die Fehler, die normale Durchspiel-Bots nie finden. Auftrag 12 (Bericht docs/qa/ultra-fehlerjagd.md, falls schon vorhanden) hat den normalen Spielablauf K1–K7, Speichern/Laden, Kampf, Rituale, Koop und Texte geprüft. Lies ihn zuerst und melde nichts doppelt. Dein Fokus: Grenzfälle, Zeitprobleme und ungewöhnliches Spielerverhalten.

Funde sind ausdrücklich erwünscht. Jeder echte Fehler, den du findest, ist ein Gewinn, und je mehr echte, belegte Fehler du lieferst und behebst, desto besser war deine Arbeit. Sei hartnäckig und kreativ: denk wie ein Spieler, der alles falsch macht. Ein Bericht „keine Fehler gefunden“ ohne dokumentierte Versuche gilt als nicht erledigt. Aber: nur echte, nachgewiesene Fehler, nichts erfinden.

Suche gezielt:
- Zeit und Reihenfolge: Szene wechseln während Animation, Tween, Dialog oder Kampfstart; Speichern genau beim Kapitelwechsel, Aufstieg oder Kampfende; zwei Ereignisse im selben Frame; asynchrones Laden (Assets, Cloud) bricht ab oder kommt zu spät.
- Eingaben: Tasten- und Klick-Spam, Doppelklick auf Kaufen/Bestätigen (doppelte Käufe, doppelte Belohnungen), Menü öffnen während Dialog oder Kampf, gleichzeitige Eingaben von Spieler 1 und 2, Gamepad während des Spiels abziehen und wieder anstecken.
- Browser-Umgebung: Tab im Hintergrund (visibilitychange) und lange danach zurück, Fenstergröße und Ausrichtung ändern (Handy hoch/quer), sehr niedrige Bildrate, localStorage voll oder gesperrt (privater Modus), Sprache mitten im Spiel wechseln.
- Lange Sitzungen: Speicherlecks (Listener, Timer, Sprites, die nie zerstört werden) über viele Szenenwechsel und Kämpfe; messbar mit einem Skript, das 200 Wechsel macht.
- Zahlen und Grenzen: Geld, Gegenstände, Tragkraft, Unruhe, Verdauung, Ruf an 0 und am Maximum; negative Werte; volle Inventare; Uhrzeit-, Tag-, Jahreszeit- und Wettergrenzen (Mitternacht, Jahreswechsel).
- Zustandsautomaten: Aufträge, Dialoge, Rituale und Kapitel in ungewöhnlicher Reihenfolge erledigen; Fuzzing mit zufälligen gültigen Aktionen über viele Seeds (Eigenschafts-Tests: „Spiel stürzt nie ab“, „Geld nie negativ“, „Auftrag nie doppelt belohnt“).

Vorgehen: schreib dafür eigene Werkzeuge (tools/qa/grenzfaelle/, Fuzzer, Eigenschafts-Tests, Playwright-Läufe im Browser mit `node` und dem vorinstallierten Chromium) und dokumentiere jeden Versuch, auch die erfolglosen.
Reparieren: alle eindeutigen Fehler, jeweils mit Test (vorher rot, nachher grün). Design-Fragen und Balance-Auffälligkeiten NICHT ändern, nur melden.
Bericht docs/qa/grenzfaelle.md: geprüfte Versuche (Bereich, Versuch, Ergebnis), Tabelle der Funde (Nr., Schwere Blocker/Mittel/Klein, Beschreibung, Beleg mit Seed/Schritten, Stand behoben/offen, Vorschlag), neue Werkzeuge und wie man sie startet.

Regeln:
- Repo: https://github.com/Wuerfelduell/Nebelakten (Browser-Spiel, Phaser 3, Vite, JavaScript-Module unter src/, Tests mit `npm test` = node --test tests/*.test.js). Fang sofort an und arbeite gründlich und lange.
- KEINE Balance-Änderungen: keine Werte für Schaden, Leben, Preise, Drops, Verdauung oder Gegnerstärke ändern.
- Gezielte Reparaturen; nichts umbenennen oder umbauen, was nicht nötig ist. Keine Grafiken erzeugen. Spielstand-Format nicht brechen.
- Neue Spieltexte auf Deutsch schreiben und immer auch ins englische Wörterbuch unter src/i18n/en/ eintragen; im Spiel wird der Spieler immer geduzt.
- Vor dem PR `npm test` laufen lassen; alles muss grün sein. Lange Läufe nicht in npm test hängen, sondern als eigene Skripte.
- Ergebnis: ein Pull Request auf `main` mit kurzer deutscher Beschreibung (Zahl der Funde, was behoben, Link zum Bericht). Danach kurz auf Deutsch antworten.
```

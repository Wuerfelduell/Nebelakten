# Feature-Liste (intern)

Stand: 01.12.2026, nach PR #989; Early-Access-Rahmen und Story-Stand der Kapitel am 02.12.2026 nachgezogen (nach PR #1026); Steam-Fassung am 06.12.2026 nachgezogen.
Ehrliche Bestandsaufnahme als Grundlage für den Early-Access-Text
(„Was ist drin / was kommt noch“). Quelle sind Code, Daten und Merge-Historie, nicht Wunschdenken.

**Rahmen für Early Access (Seb, 02.12., ersetzt „Varrowmouth ist das EA-Ende“ vom 30.11.):** Der Early-Access-Inhalt
umfasst K1 bis K3 und endet mit dem Starling-Kampf am Endbahnhof von Dunscar (Ende K3, je nach Spielweise rund 12 bis 20 Spielstunden). K4 bis K7
sind gebaut und durchspielbar, gehören aber nicht zum Umfang beim Start und sind kein Launch-Blocker. Sequenz 0 kommt
nach dem Launch auf die Roadmap. Geplanter EA-Start Mitte Januar 2027.

**Zeichen:** ✅ fertig und im Spiel · 🟡 gebaut, aber unvollständig, kaum echt getestet oder abhängig von etwas
Externem · 🔲 Platzhalter oder fehlt

Umfang laut `src/data` (alle Pakete zusammengesetzt, gezählt am 01.12. über `tests/helpers.js` → `loadContent()`):
174 Karten, 401 Figuren, 874 Dialoge, 323 Aufträge, 24 Fälle, 917 Begegnungen, 1.308 Gegenstände, 790 Hinweise,
514 Informationen, 196 Schlussfolgerungen, 64 Enden, 158 Epilogtafeln, 334 Zeitungen, 204 Bestiariumstexte,
67 Erfolge, 47 Lexikon-Einträge, 10 Pfade mit je 9 Sequenzen (9 bis 1).

---

## 1. Hauptgeschichte

| Kapitel | Stand | Anmerkung |
|---|---|---|
| K1 Kettlegate | ✅ | 9 Fälle, Finale gegen Starling, Kapitelende braucht Seq 7. Neuer Einstieg: Fall zuerst, Holts Training erst bei erster Gefahr (#852, A/B mit altem Einstieg für Playtests). |
| K2 Wexmoor | ✅ | Eigene Akten, Gilde, Zelle mit Ausbruch, Nebelherz, Bürgen für den Zirkel. Bewusst hart. Kapitelende braucht Seq 6. Der Weg nach Dunscar hängt am Ende: Hales Telegramm gibt es in zwei Fassungen (Hülle als Zeuge mitgenommen oder nicht), und Starling greift am Bahnsteig Zunders Frage oder Hales Auftrag auf (Story-Abgleich 02.12.). |
| K3 Dunscar | ✅ | Offene Welt ab Ankunft, Rache an Starling, Aufstieg zum Halbgott. Der Bahnsteig öffnet nach drei Spuren: Stimmen aus Dunscar oder die Opferstellen des Alten (vorher reichte ein Gerücht; alte Spielstände behalten ihren Zugang). Vier Endbilder eingebaut (#841). Starling am Endbahnhof ist Heiliger (Sequenz 3); wer verliert, wird vor den Thron getragen und stürzt nach Calderwick (#1001). Wer gewinnt, fährt ihm nach: Gespräch im Waggon, Thron, Sturz, mit seinem Fahrschein in der Tasche. Starlings Begrüßung richtet sich nach der Nacht in Kettlegate (Niederlage, Sieg über seine Erscheinung, Vey beschuldigt, zu frühe Razzia). **Ende des Early-Access-Inhalts:** Nach dem Kampf stürzt du in beiden Fällen als Zwischenszene nach Calderwick. Nach dem Aufprall kommt Pfiffs Zettel aus Dunscar (je nach offener oder gelöster Nachtzugakte), dann die Karte „Ende von Kapitel 3: Dunscar“ mit Rückblick je Ausgang, der Narbe als letztem Bild und dem Hinweis „Hier endet der Early-Access-Inhalt“, dann der Kapitelrückblick. Das Ende hängt am Spielstand und übersteht Speichern und Laden. Kapitel 4 beginnt erst an der Aufschlagstelle in Calderwick, das Spiel läuft danach normal weiter. |
| K4 Calderwick | ✅ | „Der Aufstieg“, Stadtplan je Terrasse, Pfadviertel mit Gilden, Herzkette, Rivalen. Wetherby kennt nur den Frachtbrief, was mit den Kisten geschieht, wird erst in Briarholt ermittelt. |
| K5 Briarholt | ✅ | „Die Kur der Gefallenen“, Enden mit Endbild und Epilog. Jeder Patient antwortet selbst auf Rückgabe, Verwahrung oder Vernichtung seines entnommenen Teils. Die zehn Einzelgänger sind Engel (Sequenz 2) an der Schwelle zur Krone, keine Könige. |
| K6 Zweiter Aufstieg | ✅ | Calderwick ↔ Briarholt bis zum Thron, Narbe aus Licht. Starling steht als Erzengel (Sequenz 1) vor dem Thron, stirbt nach dem Fall und hinterlässt seinen Rest; der Alte gibt nur die Trankformel für Sequenz 0, kein Ritual (#1009). Der Schaffner fährt erst, wenn die Leitung aus Briarholt kalt ist. Veras Fallbuch nennt einen zweiten gefallenen König, dessen Spur an der Küste endet: der Grund für die Fahrt nach Varrowmouth. |
| K7 Varrowmouth | 🟡 | Fünf Akte, Gezeiten, Abspann. Schluss seit 02.12. (#1014, #1015, #1023, #1025): Spuren auf Ismay Harrow in Akt I bis IV, Enthüllung beim Vorlesen des Eintrags, drei Tage Frist, Duell am alten Leuchtfeuer, drei Enden: „Der Letzte von uns“, „Ismay siegt“ und das geheime Ende „Würdig“. Story-Abgleich 02.12.: Akt V fragt jetzt, ob die letzte Zeile gelesen werden darf, wenn niemand weiß, wen sie weckt. Nells Antwort gilt am Pult (mit ihr, gegen ihr Nein oder ungefragt), Ismay und die Epiloge greifen sie auf. Die Stadt-Texte hängen an der einzelnen Handlung (geräumte Schlickgassen bleiben leer), Tams Vorbereitung zählt als halbe Handlung. Jedes der drei Treffen hat eine Frage mit zwei Antworten, im zweiten erzählt Ismay, wie sie die Krone schon einmal abgelegt hat; im Duell zögert sie sichtbar, solange du nichts abwehrst. Tam und die übrigen Einwohner haben nach den drei Enden wieder einen Gesprächseinstieg. Die vier alten Enden bleiben nur als Daten für alte Spielstände. Eigene Schlussbilder sind bestellt, bis dahin Platzhalter. Offen (Sebs Entscheidung): Bei „Würdig“ trägst du weiter Ismays Rest, sie schenkt ihn dir; ein viertes Ende, das Nells Nein achtet und die Zeile offen lässt, gibt es nicht. |
| Durchgängigkeit K1–K7 | ✅ | Durchspiel-Bot (#768) spielt die ganze Hauptgeschichte im Browser durch, bei jedem PR und nachts. |
| Kapitelübergänge und -enden | ✅ | Reise als Zwischenszene, Kapitelrückblick, Abspann mit Epilog-Tafeln je Ende. Kapitelenden K1–K3 mit Starlings Bogen (#860). K3 endet mit eigener Kapitelende-Karte samt Early-Access-Hinweis (siehe K3). |

## 2. Ermitteln

| Funktion | Stand | Anmerkung |
|---|---|---|
| Hinweise, Quellen, Vermutung/sehr wahrscheinlich | ✅ | |
| Notizbuch mit Verknüpfen, Auto-Verknüpfen ab K2, Suche (F) | ✅ | |
| Fallakte, Auftragstagebuch mit Filtern und Ziel auf der Karte | ✅ | |
| Lexikon (47 Einträge in 8 Gruppen, schaltet sich beim ersten Kontakt frei) | ✅ | |
| Geheimschrift-Minispiel in allen Städten | ✅ | |
| Personen-Wegweiser, Tipps nur von Marlowe | ✅ | |

## 3. Pfade, Sequenzen, Aufstieg

| Funktion | Stand | Anmerkung |
|---|---|---|
| 10 Pfade, Seq 9 → 5 (Formel, Zutaten, Braukessel, Verdauung) | ✅ | Waage, Moor und Uhr leihen auf der Karte noch die Grundgrafik von Eisen, Kessel und Schlüssel (`PATHWAY_STANDIN`). |
| Rituale Seq 6 und 5 | ✅ | |
| Seq 4 Halbgott: Ritual (solo), Schwellenwächter, Pfadgestalt | ✅ | Seb mag Gestalt und Aufstieg sehr. |
| Seq 3 → 1: Formeln, Ritualketten, Wächter, Weltwandel (Seq 2) | 🟡 | Gebaut und spielbar, Ritualwächter je Pfad handgezeichnet (#875). **High-Sequence-Problem**: fühlt sich nach Pflichtarbeit an statt nach Bedeutung (verschoben auf Woche 3). Balancing nur per Simulation, kaum echt gespielt. |
| Gestalt wächst mit Seq 3, 2 und 1 | ✅ | Alle zehn Pfade mit eigener Gestalt je Stufe: Seq 3 als Wesen neu (EJ, #793), Seq 2 Engel (EK, #896/#907), Seq 1 (EL, #896/#897). |
| Seq 0 | 🔲 | Nur als Gerücht und Kreideschrift. Der Alte nennt die Hauptzutat (drei Reste von Erzengeln: Starling, Ismay, ein dritter fehlt), das Ritual verschweigt er. Kein Weg dorthin. Erzengel gibt es sonst keine: Die zehn starken Einzelgänger in Briarholt sind Engel (Sequenz 2) an der Schwelle zur Krone (Seb 02.12.). **Kommt nach dem EA-Launch (Roadmap).** |
| Nachbarpfade, Pfadwechsel ab Seq 4 | ✅ | |
| Unruhe, Kontrollverlust, Macken, Pfadgänger-Rest | ✅ | Nie Game Over. |
| Welt-Fähigkeiten, Schnellleiste 1–9, Gestalt auf 0 | ✅ | Einzeln ausblendbar. |
| Rivale auf dem eigenen Pfad (Bogen in drei Schritten) | ✅ | Spielt komplett. Eigene Kampfblätter je Pfad für Rivalen und Kopfgeldjäger (EY/EZ), zweiter Rivale mit eigenem Blatt auf 8 von 10 Pfaden (Echo und Waage leihen das Blatt von Rivale 1). |
| Gebete, Gläubige, Heimkehr ab Seq 3 | ✅ | |

## 4. Kampf

| Funktion | Stand | Anmerkung |
|---|---|---|
| Rundenkampf mit Timing (Takt, Ausweichen, Parieren) | ✅ | |
| Gruppen bis drei Gegner, Flächenfertigkeiten, Aufladeschläge | ✅ | |
| Gegner-Pfadgänger, Gegner lernen dich kennen, Eliten, Bosse mit Phasen | ✅ | Viele Gegner seit 01.12. mit eigenen Figuren statt umgefärbter Blätter (Codex ET–FD), Boss-Auftrittsbilder. |
| Kampfanzeige für Neulinge (Zugfolge, Absicht, Schadensvorschau) | ✅ | |
| Kampfeffekte und -klänge je Pfad | ✅ | |
| Schwierigkeit Leicht/Normal/Schwer/Albtraum | ✅ | |
| Balancing spätes Spiel (Calderwick bis Varrowmouth) | 🟡 | Nur Simulation (ohne Gestalt/Artefakte) und Sebs eigene Läufe. Kampfprotokoll im Playtest soll echte Zahlen liefern. Regel: keine Abschwächung nur wegen Sim. |
| Kopfgeldziele Calderwick | ✅ | Eigene Kampfblätter (Codex EE). |

## 5. Welt und Leben

| Funktion | Stand | Anmerkung |
|---|---|---|
| Tag/Nacht, Jahreszeiten-Uhr, Wetter mit Kampfwirkung, Nebelnächte | ✅ | |
| Dynamisches Licht, Wettereffekte (Pfützen, Schnee mit Spuren) | ✅ | Abschaltbar bzw. sparsam stellbar. |
| Varrowmouth-Gezeiten (Karten ändern sich mit Ebbe/Flut) | ✅ | |
| Einwohner mit Tagesabläufen, Gesten, Geplauder, Schirmen bei Regen | ✅ | |
| Beziehungen zu jeder Figur, Geschenke | ✅ | |
| Begleiter-Gespräche am Feuer | ✅ | |
| Zeitungen mit Echo auf eigene Taten, Post/Briefe | ✅ | |
| Träume (Vorahnungen, Rückblicke, Visionen) | ✅ | |
| Händler, Pfandleiher, Nachtmarkt, Fahrende Auktion | ✅ | |
| Geheime Zirkeltreffen mit Auktionen (alle Städte) | ✅ | |
| Eigenes Haus und Lager, Tragkraft, Tiergefährten, Sekten, Feste | ✅ | |
| Nebenaufgaben in allen sieben Städten | ✅ | |
| Bestiarium als Wegweiser, 67 Erfolge in 6 Gruppen | ✅ | In der Desktop-Fassung an Steam angebunden (Liste `desktop/steam-erfolge.json` wird aus `ERFOLGE` erzeugt). Symbole und Einträge müssen in Steamworks noch angelegt werden. |
| Launische Artefakte, Ausrüstungs-Sets, Vergleich grün/rot | ✅ | |
| Narbe aus Licht (K6) | 🟡 | Nur als Code-Effekt, keine eigene Grafik. |

## 6. Zu zweit

| Funktion | Stand | Anmerkung |
|---|---|---|
| Lokaler Koop an einem Gerät (Tastatur + Gamepad) | ✅ | Eigener Pfad, Inventar, Leben je Spieler. Splitscreen in den Calderwicker Pfadvierteln. |
| Online-Koop (Raumcode, Supabase Realtime + WebRTC, TURN über Metered) | 🟡 | Funktioniert im Test mit zwei Tabs, gegen Abbrüche und verspätete Nachrichten gehärtet, Raum gehört dem ersten Gast. **Über echte, verschiedene Netze kaum getestet** (Woche 5). Gast sieht einen Videostrom (480×270, ~80–130 ms Verzögerung), Host muss im Vordergrund bleiben, Sprache folgt dem Host. |
| Freunde und Einladungen | 🟡 | Braucht Konto und die Supabase-Funktionen aus `docs/supabase/nebelakten_freunde.sql`. |

## 7. Bedienung, Komfort, Zugänglichkeit

| Funktion | Stand | Anmerkung |
|---|---|---|
| Tastatur, Gamepad (allein spielbar, alle Menüs ohne Maus, #854), Handy per Touch | ✅ | |
| Tasten und Gamepad frei belegbar je Spieler | ✅ | |
| Hauptmenü, Pausenmenü, lebendiger Titelbildschirm | ✅ | Pixel-Wortmarke mit Glimmen und Favicon (Codex ED), auch im Ladebildschirm (#877). |
| Barrierefreiheit: Textgröße, Farbhilfe, Hoher Kontrast, Kampftempo, Lesezeit, Wackeln/Blitze dämpfen, Klang-Hinweise | ✅ | |
| Einstieg für Neue: Fall zuerst, Training bei erster Gefahr, Einstiegstipps zur rechten Zeit | 🟡 | Gebaut (#852). Ob Neue nach Fall 1 freiwillig weiterspielen, misst der Playtest (A/B, Woche 2/3). |
| Fotomodus (K), Kartenmarkierungen (M), Chronik, Galerie, Statistik | ✅ | |
| Ladebildschirm, Sammelpakete beim Start | ✅ | Handy rund 12 s bis zum Titelbild. |

## 8. Spielstände

| Funktion | Stand | Anmerkung |
|---|---|---|
| Drei Plätze, Autospeichern sichtbar, geprüftes Schreiben, Warnung beim Schließen | ✅ | |
| Sicherungen, alte Stände aus 4 Versionen ladbar (Datei-Export/-Import am 01.12. entfernt, #869, am 07.12. für die Testphase wieder an, Albtraum gesperrt; vor EA wieder aus) | ✅ | Vor dem Playtest abgesichert (#766), Laden unvollständiger Stände gehärtet (#835/#856/#865). Speichertest-Bot jede Nacht. |
| Konto und Cloud-Speicher (Supabase) | 🟡 | Gebaut; Mailversand im Gratis-Tarif begrenzt. Auf Steam laufen Spielstände über Steam Cloud. Einziger Weg, Browser-Stände in die Steam-Fassung mitzunehmen (im Browser abgleichen, in der Exe mit demselben Konto anmelden), in der Exe noch nicht ausprobiert; Erfolge wandern nicht mit (`desktop/README.md`). |

## 9. Sprache, Klang, Grafik

| Funktion | Stand | Anmerkung |
|---|---|---|
| Deutsch | ✅ | Ausgangssprache. |
| Englisch | ✅ | Ganzes Spiel DE/EN. Neue Texte kommen immer mit EN-Eintrag. Laufzeit-Prüfungen (gebauter Inhalt `tools/i18n-inhalt.mjs`, Oberfläche `tools/i18n-sichtbar.mjs`/`tools/i18n-rundgang.mjs`, Durchspiel `--en`) finden keine sichtbare Lücke. Die alte Zahl „8.800 fehlend“ von `tools/i18n-extract.mjs` waren Fehlalarme (zweisprachige [de,en]-Daten, Vorlagen-Bruchstücke, Codex-Notizen); die Statik meldet jetzt eine Obergrenze von rund 1.800 Bruchstücken, die das Spiel erst zusammensetzt. |
| Musik als Notendaten, adaptive Musik, eigene Varrowmouth-Stücke | ✅ | |
| Klang: Stadtklang je Ort/Wetter, Kampfklänge je Pfad, Untertitel für Warnklänge | ✅ | |
| Pixel-Grafik Figuren, Orte, Gegner | ✅ | Die Lücken aus Codex-Runde 14/15 sind geschlossen (Gestalt Seq 3/2/1, Rivalen, Logo, Endbilder Dunscar/Varrowmouth, Kopfgeldziele, Varrowmouth-Gegner, Starling Seq 3/2). Rest siehe „Offen“ unten. Was ohne PNG ist, zeichnet `textures.js` prozedural. |
| Steam-Store-Grafik (Capsules, Logo, Icon) | ✅ | Geliefert und maßgerecht (30.11., Runde 2). Screenshots und Trailer fehlen noch (Woche 4). |

## 10. Technik, Tests, Werkzeuge

| Funktion | Stand | Anmerkung |
|---|---|---|
| Testsuite (`npm test`), Rauchtest im Browser, Durchspiel-Bot K1–K7 | ✅ | Bei jedem PR und Push auf `main`. |
| Playtest-Paket (`docs/playtest/`, Link `?playtest=1`, Notizen mit N, Export) | ✅ | Notiz-Upload braucht `docs/supabase/nebelakten_playtest.sql`, sonst nur Datei-Export. |
| Kampfprotokoll und Abgleich mit der Simulation | ✅ | |
| Testmodus, Startparameter je Kapitel | ✅ | Bleibt laut Seb (01.12.) auch in der veröffentlichten Fassung erreichbar (kennwortgeschützt). |
| Steam-Fassung (Electron, Steamworks, Erfolge, Steam Cloud) | 🟡 | Gebaut, noch nicht auf echter Steam-Seite getestet. Windows-Exe über Electron (`desktop/`, Anleitung `desktop/README.md`), Steamworks über steamworks.js: Erfolge, Overlay, Spiegel der Spielstände als Dateien für Steam Cloud, Rich Presence (`docs/steam/rich_presence.vdf`, HO #46), Steam-Deck-Erkennung mit Bildgröße Auto/Scharf/Füllend und großer Schrift (HJ #42, `docs/steam/steam_deck.md`), Knopfsymbole für Xbox, PlayStation, Switch und Deck (HN #47), Knopf „Fehlerbericht speichern“ (HM #48), Trailer-Aufnahme `npm run trailer` (HH #45), Dauerlauf-Messung `npm run dauerlauf` (HL #67). Offen: Steam-Seite und App-ID, Upload über SteamPipe, Hardwaretest auf dem Deck, Rich Presence und Erfolge in Steamworks eintragen. Online-Koop läuft auch in der Exe über Supabase, Remote Play Together zusätzlich empfohlen (Seb, 05.12.). Begriffe: Copyright-Check (#876, `docs/qa/copyright_check.md`) fand keine fremden Figuren/Orte; Sequenz-System, Halbgott und Engel bleiben (Seb). Die README nennt das Vorbild nicht mehr (Seb, 02.12.). Seit 06.12. heißen die LotM-nahen Begriffe Pfadgänger/Pathwalker, Path, Erzengel/Archangel und Pfadgestalt/Path Form (Seb). |

---

## Offen vor Early Access (aus dieser Liste)

1. K1 bis K3 samt Übergang nach K4 rund prüfen (frisch durchspielen). Die EA-Grenze nach K3 ist im Spiel sichtbar (Kapitelende-Karte mit Hinweis, 02.12.). Das Varrowmouth-Ende ist kein Launch-Blocker mehr.
2. High-Sequence-Problem Seq 4 → 1 (Woche 3).
3. Einstieg und Kapitel 1 mit echten Neuen prüfen (Playtest Woche 2/3, A/B).
4. Online-Koop über echte, verschiedene Netze testen (Woche 5).
5. Restliche Grafiklücken: Waage, Moor und Uhr leihen auf der Karte die Grundgrafik von Eisen, Kessel und Schlüssel
   (`PATHWAY_STANDIN` in `src/data/sequenzen.js`); Narbe aus Licht ohne eigene Grafik; zweiter Rivale für Echo
   und Waage ohne eigenes Blatt.
6. Steam-Fassung auf der echten Steam-Seite testen (App-ID, Upload, Erfolge und Rich Presence in Steamworks, Deck-Hardware), Screenshots und Trailer.
7. Begriffsfrage vor Steam entscheiden (siehe Technik-Tabelle).
8. Spielstand-Datei-Export/-Import wieder abschalten (Seb 07.12.: „vor EA wieder raus“): `SPIELSTAND_DATEI_AN = false` in
   `src/core/Spielstaende.js`, dann README-Abschnitt Spielstände und Zeile in Abschnitt 8 anpassen. Test `tests/spielstand_datei.test.js` mit anpassen.

## Kandidaten für „Was kommt noch“ (EA-Roadmap)

- **Kapitel 4 bis 7** (Calderwick bis Varrowmouth) und damit Sequenz 4 bis 1, während des Early Access.
- **Seq 0:** der Weg zum Thron über drei Reste von Erzengeln und das Ritual unter dem Fels (fest nach dem Launch).
- Feinschliff des späten Spiels nach Tester-Zahlen (Kampfprotokoll).
- Eigene Grafik für Waage, Moor und Uhr auf der Karte.

## Für Store-Texte: was man sagen darf

**Darf man versprechen:** drei Kapitel Hauptgeschichte zum Start (Kettlegate, Wexmoor, Dunscar, Ende mit dem
Starling-Kampf), durchgehend spielbar (vom Bot jede Nacht durchgespielt); zehn Pfade, im Startumfang von Sequenz 9 bis 5
mit Ritualen (Sequenz 4 in Dunscar mit Glück über eine seltene Formel);
Ermitteln mit Quellen und Schlussfolgerungen; Rundenkampf mit Timing und vier Schwierigkeitsgraden; lokaler Koop;
Deutsch und Englisch komplett; Barrierefreiheit-Optionen; 67 Erfolge im Spiel.

**Nur mit Einschränkung:** die Kapitel 4 bis 7 (gebaut und durchspielbar, aber in Arbeit und nicht Teil des Umfangs beim Start); Online-Koop (eingebaut, über echte Netze kaum getestet, Gast sieht Videostrom); hohe
Sequenzen und spätes Balancing (spielbar, wird nach Feedback geschliffen); Cloud-Speicher (heute Supabase-Konto,
auf Steam über die gespiegelten Spielstandsdateien in Steam Cloud, noch nicht mit echter App getestet).

**Nicht versprechen:** Sequenz 0 (kommt nach dem Launch, ohne Termin); Steam-Erfolge, Steam Cloud und Remote Play
Together erst, wenn sie mit der echten App getestet sind (gebaut, aber ungetestet); Steam Deck erst nach dem Hardwaretest
(Bild und Schrift angepasst, nicht auf dem Gerät geprüft); andere Betriebssysteme als Windows (nur Windows gebaut);
eine genaue Spielzeit (nur Schätzung aus Playtests: rund 12 bis 20 Stunden, so auch in den Shoptexten);
die Gestalt und Sequenz 3 bis 1 als Teil des Startumfangs (kommen mit K4 bis K7).

Die Shoptexte in [docs/steam/](steam/) (DE, EN, Early-Access-Fragen, Feature-Bestand) sind am 06.12. auf den
Startumfang K1–K3 umgeschrieben. Stellen mit [NACH TEST] bzw. [SEB] (Erfolge, Cloud, Remote Play, Dauer, Preis) vor
dem Einstellen klären.

# QB – Kapitel 4 und 5 prüfen und reparieren

28.12.2026 · Basis `810314be` · Die Zeilennummern beziehen sich auf den Stand nach der Reparatur.

## 1. Kurzfazit

| Kapitel | Note vor den Korrekturen | Eindruck |
| --- | --- | --- |
| 4 · Calderwick | 8/10 | Fallbuch, Akte und Linie führen weiter. Der Hinweis zum Verlassen des Viertels überlagerte im Koop die Talentleiste. Die beiden Gebete einer Stadt trugen denselben Titel. |
| 5 · Briarholt | 7/10 | Die vier Entscheidungen haben unterscheidbare Folgen. Gleich am Eingang stand Frost zweimal da. Fünf Schriftstücke lagen auf den Feldern ihrer Gesprächspartner. |

Neun Befunde behoben, kein bestätigter Fortschrittsblocker. Der größte Unterschied für den Einstieg ist der einzelne, eindeutig ansprechbare Heizer.

**Reichweite.** Die vollständigen Wege liefen mit den Node-Werkzeugen. Im Browser habe ich gespeicherte Zwischenstände geladen und über Tastatur, Maus oder Touch weitergespielt. Das umfasst Zielanzeigen aller Akte, einzelne Wege, Gespräche, Auswahl und Bestätigung aller vier K5-Enden. Es war kein durchgehender manueller Erstbesuch in jeder Gerätevariante. Für gezielte UI-Prüfungen waren die Positionen vor den Stationen vorbereitet. In diesen Läufen diente `window.__nebel` zum Ablesen. Die Kartensonde lädt Karten direkt.

## 2. Rückfälle aus OA und OD

| Frühere ID | Status in QB |
| --- | --- |
| OA L8 / OD NL11 | **Teilrückfall, behoben in QB-K5-01.** Der Auftrag zeigte richtig zum Dampfrohr. Seit die Station selbst Frost zeichnet, erschien er beim ersten Besuch doppelt. Der sichtbare Heizer am Rohr bleibt erhalten. |
| OA B1–B3 | Regressionstests grün. Die alten Paare aus zwei interaktiven Objekten bleiben getrennt. QB-K4-01 und QB-K5-02/03 betreffen jeweils eine Figur und ein Objekt. |
| OA S1–S4, S6, S7, S9, L11, L12 | Kein Rückfall in den vorhandenen Prüfungen zu Routen, Warmwechsel, Abschluss, Bossphasen, Noel, Koop, Felix/Greavesend und Prüfstein. |
| OA L2, L15 | Bewusst so. Pendelzug und geliehene Bilder unverändert. |
| OD NS1, NL13, NL14 | Vorhandene Tests grün für Nachfrage, Leitung bei fünf Bürgen und Reinigungshinweis. |
| OD NB1, NS13, NS14 | Teilen und Zusammenführen liefen. Die speziellen Kombinationen aus Fahrt, laufendem Kampf, Inventar und Rivalen habe ich nicht vollständig wiederholt. |
| OA S5, S8, S10, L1, L3–L7, L9–L10, L13–L14 und übrige OD-Punkte | Aus den Stichproben kein weiterer gesicherter Rückfall. Keine vollständige Wiederholung aller historischen Varianten. |

## 3. Befunde

Alle Tests stehen in [codex_qb_kapitel45.test.js](../../tests/codex_qb_kapitel45.test.js). Die Testnamen beginnen mit der jeweiligen ID. Bei Datenbefunden gelten beide Sprachen und alle Geräte. Die Koordinaten sind Kacheln ab null. Gleiche Kacheln erschweren die Auswahl. Wegen der versetzten Bildmitten belegen sie allein keine vollständige Sperre.

### Kapitel 4

**BLOCKER und LOGIK** – Kein bestätigter Befund.

**VERWIRRUNG**

- **QB-K4-01 · Hesk verdeckt die Sitzfeder.** Röhrenhof, Fährte 13. Bei `k4_arrived`, `cwa_akte_offen` und ohne `k3h_nacht` lagen `cw_hesk` und `cwa_13_obj2` auf (7,21). **BEHOBEN** in `src/data/calderwickStadtplan.js:248–258`. Hesk weicht nach der Verteilung auf (9,22) aus. Test prüft Tagesbelegung und Nachtwechsel.
- **QB-K4-02 · Zweimal derselbe Gebetstitel.** PC DE, Meldungen und Auftragsliste nach dem Sturz, ab Sequenz 4/3/2 jeweils zwei weitere Aufträge. [Vorher](codex_QB/gebete-vorher.png). **BEHOBEN** in `src/data/heimkehr.js:409` und `src/i18n/en/codex_QB.json:3–8`. Das konkrete Anliegen unterscheidet die Paare. Test prüft sechs eindeutige Titel in beiden Sprachen. Die Heimkehr bleibt an Sequenz 3 gebunden.
- **QB-K4-04 · Talentleiste hinter dem Hinweis.** PC DE, lokaler Koop, P1 in `o3_eisen`, P2 am Gleisfuß, `splitOn`. [Vorher](codex_QB/split-vorher.png) und [nachher](codex_QB/split-nachher.png). **BEHOBEN** in `src/ui/Ui.js:476–482`. Im geteilten Bild versetzt die UI beide Hinweise. Unterkante 634,67 px, Talentleisten ab 645,36 px. Test prüft beide Seiten, Rücksetzung und ungeteilten Start außerhalb der beiden Städte.

**KLEINIGKEIT**

- **QB-K4-03 · „nach Das Nietenviertel“.** PC DE, Stadtkarte am Gleisfuß, sichere Fahrt in ein freigeschaltetes `o3_*`-Viertel. [Vorher](codex_QB/kutsche-vorher.png) und [nachher](codex_QB/kutsche-nachher.png). **BEHOBEN** in `src/ui/UiReise.js:315–318` und `src/i18n/en/codex_QB.json:2`. Das Ziel steht über dem Satz. Test prüft zehn Namen und den bisherigen Satz für je ein Ziel aus K1–K3.

### Kapitel 5

**BLOCKER** – Kein bestätigter Befund.

**LOGIK**

- **QB-K5-01 · Zwei Heizer Frost im Kutschenhof.** PC EN, Handy DE. `bha_reise_frei` gesetzt, `k5_arrived` fehlt. Die Ankunftsstation (4,3) zeichnet seit `src/data/briarholtStory.js:125` dieselbe Person wie der NPC (9,5). [Vorher](codex_QB/frost-vorher.png), [Touch nachher](codex_QB/frost-touch.png), [Ansprache](codex_QB/dialog-touch.png). **BEHOBEN** in `src/data/packs/k5_orte/maps.json:367,909`. Nur die Station ist sichtbar. „Dem Heizer folgen“ öffnet Akt I im Bügelraum. Zwei Tests prüfen beide Temperaturen, Wegweiser und Ortswechsel.

**VERWIRRUNG**

- **QB-K5-02 · Drei verdeckte Lesestücke.** Bei `k5_arrived` lagen Grußkarte, Entlassungsbrief und Lichtstände auf den Feldern von Henshall, Rookwell und Dipple. **BEHOBEN** in `src/data/packs/k5_nebenquests/lesestuecke.json:221,383,518`. Pavillon (6,3) → (9,3), Speisesaal (5,3) → (7,3), Mutterhaus (4,3) → (6,3). Zwei Tests prüfen freie Plätze und Leseflaggen in beiden Raumfassungen.
- **QB-K5-03 · Postfachantwort und Reserve unter Figuren.** `k5_arrived`, nach Bilanz I mit aktivem `bhn_postkarten` bzw. nach IV mit aktivem `bhn_wintervorrat`. Felix und Malkin standen jeweils auf Fund 2. **BEHOBEN** in `src/data/packs/k5_nebenquests/platzierung.json:94–105,694–704`. Kutschenhalle (4,3) → (4,4), Kesselgrund (5,3) → (6,4). Test prüft gleichzeitige Sichtbarkeit und freie Felder, kalt wie warm.

**KLEINIGKEIT**

- **QB-K5-05 · Langer Hinweis ragt in die Talentleiste.** PC EN, Kutschenhof nach `bha_reise_frei`, vor `k5_arrived`. [Vorher](codex_QB/hinweis-en-vorher.png) überdeckte „The stoker at the steam pipe“ den rechten Rand des letzten Talents. **BEHOBEN** in `src/ui/Ui.js:476–482`. [Nachher](codex_QB/hinweis-en-nachher.png) liegen auch solo 10,69 px dazwischen. Die Regel gilt in Calderwick und Briarholt. Test prüft Ortswechsel einschließlich Rückfahrt und K1–K3.
- **QB-K5-04 · Nell Rusk beginnt in einer Palme.** Musikpavillon, `k5_arrived`, ohne `k3h_nacht`, festes Dekor auf (5,10). **BEHOBEN** in `src/data/packs/k5_nebenquests/einwohner.json:85–93`. Start auf (7,10). Test prüft den Platz und den nächtlichen Wechsel in den Kutschenhof in beiden Fassungen.

## 4. Zeit bis zum nächsten sichtbaren Ziel

PC DE 1280 × 720, ein Messwert pro geladenem Stand, Minuten ab Klick auf „Fortsetzen“ einschließlich Laden. Das ist die Zeit bis zur ersten sichtbaren Zielzeile. Laufwege, Lesezeit und menschliche Entscheidungszeit sind damit nicht gemessen. Die fünf Akte in Calderwick gehören zur freiwilligen Nebenakte. Die Hauptgeschichte läuft unabhängig davon.

| Akt | Calderwick | min | Briarholt | min |
| --- | --- | ---: | --- | ---: |
| I | [Gepäckhalle](codex_QB/nebenakte.png) | 0,18 | Nicht entlassen · Kutschenhalle | 0,20 |
| II | Lotties Pfandhaus | 0,17 | Die fremde Abschiedsrede · Kaltes Palmhaus | 0,07 |
| III | Archivsaal | 0,07 | Beatrices Erinnerung · Musikpavillon | 0,05 |
| IV | Archivsaal | 0,05 | [Ein Rohr, das nach oben führt](codex_QB/rohr.png) · Verteilanlage | 0,21 |
| V | Röhrenhof | 0,14 | [Wer etwas zurückwill](codex_QB/stillenhaeuser.png) · Stillenhäuser | 0,21 |

Danach Sammler der Linie 0,20 min, Pfad im Notizbuch bei kalter Leitung 0,19 min, [Ankunft in der Himmelsstadt](codex_QB/ankunft.png) 0,16 min.

## 5. Geprüft, kein Fehler

- **K4-Hauptgeschichte.** Aufschlagstelle, Telegramm, Crayford, Vera, Hesk, Kiste und Ida, drei Brandspuren, Ruth, Klammer, Wetherby, Linie am Kronenarchiv. Erst `won_k4s_wetherby` schaltet die Linie frei. Sie setzt `kapitel4_done`, `bha_reise_frei` und `k4s_linie` zusammen (`src/data/calderwickStory.js:246,332–335`). Die optionale Stadtakte sperrt die Reise nicht.
- **Personen und Zeit.** Alle 20 Fährten der Nebenakte bis `cwa_end_buecher`, dazu die vier Ausgänge im Test. Ida fehlt während ihrer Gefangenschaft und kehrt nach IV zurück. Noel zahlt während ihrer Abwesenheit nicht. Das Verhör Wetherbys in V bleibt möglich. Beim Fallbuch unterscheidet Vera in `calderwickStory.js:142` einen und zwei Einträge. Im Split passt „bis ihr beide wieder draußen seid“ zur tatsächlichen Trennung.
- **Pfadviertel.** Von der Stadtkarte am Gleisfuß aus mit je einem passenden Profil „Sicher“ gewählt und die Zielkarte im laufenden Spiel kontrolliert. [Laterne](codex_QB/o3_laterne.png), [Faden](codex_QB/o3_faden.png), [Maske](codex_QB/o3_maske.png), [Echo](codex_QB/o3_echo.png), [Kessel](codex_QB/o3_kessel.png), [Eisen zu zweit](codex_QB/split-nachher.png), [Schlüssel](codex_QB/o3_schluessel.png), [Waage](codex_QB/o3_sq_waage.png), [Moor](codex_QB/o3_sq_moor.png), [Uhr](codex_QB/o3_sq_uhr.png). Beim Betreten des Nietenviertels teilte sich das Bild. Nach der Rückkehr waren [beide wieder am Gleisfuß](codex_QB/vereint.png). Die vielen Zeitungsmeldungen stammen aus den vorbereiteten Einstiegsständen.
- **Aufstieg.** Der reguläre Eisen-Spielstand hat bei `kapitel3_done` schon Sequenz 4. Die Prüfung 5 → 4 daher separat geprüft. Fünf Artefakte, doppelte Last und leere Ausrüstungsplätze rufen den Wächter. Beim [Kampfstart im Browser](codex_QB/schwelle.png) trat im vorbereiteten Zweispielerstand nur Spieler 1 an. Die Tests prüfen die Einzelkämpfe trotz zweitem Spieler und den Sieg frühestens in Runde 6. Erst ab Sequenz 3 erscheinen [die drei Fernzüge](codex_QB/heimzug.png). Im Browser mit vorbereitetem Seq-3-Stand am Gleisfuß den Zug nach Kettlegate gewählt und `nordtor` erreicht. Die Rückziele aller drei Städte deckt der Heimkehr-Test ab.
- **Briarholt.** [PC EN](codex_QB/akt1-en.png) und [Handy DE](codex_QB/akt1-touch.png) führen nach dem Heizer zur Kutschenhalle. Die Ventile ändern die Raumfassung. Der Pfeil führt nach III zum Rohr und nach IV in die Stillenhäuser. Im Browser bei der [Auswahl](codex_QB/auswahl.png) einmal „Noch nicht“ und anschließend neu gewählt. Jeden der vier Ausgänge ab einem separaten Stand vor der Entscheidung bestätigt.
- **Nachspiel.** Je Ende solo und im lokalen Koop mit Eisen/Laterne. Alle acht Stände nach dem Laden mit einer Endflagge, den fünf Aktmeldungen, einer passenden Endzeitung, dem richtigen Chroniktitel und drei Epilogteilen. Nach Sammler und kalter Leitung bis `k6_oben` in `hs_himmelsstadt2`. Der Abschied greift die Wahl in `src/data/zweiterAufstieg.js:292–296` auf.

| Ende im Browser | Endflagge | Zeitung | Orla nach dem Laden |
| --- | --- | --- | --- |
| [Jeder behält die Wahl](codex_QB/ende_wahl.png) | `bha_end_wahl` | `bha_zeitung_wahl` | da |
| [Der Winter zieht ein](codex_QB/ende_winter.png) | `bha_end_winter` | `bha_zeitung_winter` | da |
| [Die verwahrten Tage](codex_QB/ende_verwahrt.png) | `bha_end_verwahrt` | `bha_zeitung_verwahrt` | da |
| [Ein Leben ohne Schmerz](codex_QB/ende_schmerzlos.png) | `bha_end_schmerzlos` | `bha_zeitung_schmerzlos` | fort |

**Karten.** Die Sonde hat 30 Karten in Calderwick und 35 in Briarholt geladen. Zwei Treffen brauchten eine ausdrückliche Auswahl. Zusätzlich 19 Spielstände mit Tag und Nacht, kalten und warmen Varianten am fertig geladenen Inhalt nach den Platzierungsregeln in `src/data/kachelKonflikte.js` geprüft. 3.648 Kartenbelegungen mit 62.690 sichtbaren Positionen. Nach Korrektur kein Paar auf derselben Kachel und keine gleichzeitig sichtbare Doppelbesetzung einer Figur in verschiedenen Räumen in diesen Ständen. Die Suche vom Standardstart fand zu jedem Ziel begehbaren Boden im Umkreis von zwei Feldern. Das belegt die räumliche Nähe, keine Einzelinteraktion mit jedem Objekt. Stationen am Pfandhaustisch, der Rohrpost, dem Papierstapel und dem Saatbuchpult liegen auf fester Einrichtung und sind von daneben erreichbar.

**Sprache.** Karten, Figuren, zugehörige Dialoge und Aufträge nach Aufbau der Inhalte gegen die EN-Tabelle geprüft. Keine unbelegte Übersetzung in den untersuchten Feldern und keine ungültige feste Ziel-ID im Abgleich. `src/i18n/woerterbuch.js:5–8` lädt die neue JSON-Datei mit den anderen Dateien per Glob und `Object.assign`. Freie Kombinationen dynamischer Sätze und sämtliche Alternativdialoge sind damit nicht vollständig abgedeckt.

## 6. Werkzeugläufe

Die lokalen Messskripte unter `/tmp` wurden nur für die Prüfung benutzt. Die Regressionstests im PR laufen direkt im Repo. Beim ersten Anlauf von `npm test` stoppte die automatische Freigabeprüfung eine Anfrage an ein ungeprüftes Supabase-Ziel. Die abschließenden Testläufe liefen deshalb mit gesperrten IPv4- und IPv6-Sockets, einschließlich der Kindprozesse. Keine Änderungen an bestehenden Tests.

| Befehl | Ergebnis |
| --- | --- |
| `npm ci --no-audit --no-fund` | 27 Pakete installiert |
| `node tools/durchspiel/browser.mjs --seed 1 --pfad eisen --bis kapitel3_done` | Chromium-Renderer in K1 abgebrochen. Einstieg über den Node-Spielstand. |
| `node tools/durchspiel/gesamt.mjs --seeds 1 --pfad eisen --bis kapitel3_done` | OK · Kettlegate → Wexmoor → Dunscar, 48 Runden, 1.807 Knoten, 83 Karten, 638 Entscheidungen, 286 Kämpfe |
| `node tools/durchspiel/gesamt.mjs --seeds 1 --pfad eisen --bis k6_oben` | OK · K1–K5 und Ankunft, 115 Runden, 2.710 Knoten, 134 Karten, 1.020 Entscheidungen, 415 Kämpfe |
| `node tools/durchspiel/gesamt.mjs --seeds 1 --pfad eisen --koop --bis k6_oben` | OK · K1–K5 und Ankunft, 113 Runden, 2.772 Knoten, 133 Karten, 1.062 Entscheidungen, 448 Kämpfe |
| `node /tmp/save.mjs` | Eisen, Seed 1, solo und Koop bis K3. Weitere Zwischenstände mit dem K456-Werkzeug. |
| `node /tmp/weiter.mjs` | Zusätzlicher Versuch, den umfangreichen K3-Stand aus dem Gesamtbot direkt mit dem K456-Bot weiterzuführen. Nach über zwölf Minuten noch ohne Ergebnis. Die durchgehenden Läufe oben und die acht K456-Läufe sind davon unabhängig. |
| `node /tmp/akte.mjs` | 20 Fährten der Stadtakte, Ende Bücher. Zeitungen und Orla in acht K5-Ständen geprüft. |
| `node /tmp/matrix.mjs` und `node /tmp/chron.mjs` | 8/8 bis K6-Ankunft ohne Werkzeugfehler, 8/8 Chroniktitel passend |
| `node tools/look/sonde.mjs --alle --ohne-bilder --aus /tmp/sonde` | 153 Karten, davon 63 in K4/K5 |
| `node tools/look/sonde.mjs --alle --nur treffen_cw_bleisatz,treffen_cw_pfandrunde,cw_roehrenhof,bh_pavillon,bh_pavillon__warm,bh_speisesaal,bh_speisesaal__warm,bh_mutterhaus,bh_mutterhaus__warm,bh_kutschenhof,bh_kutschenhof__warm --ohne-bilder --aus /tmp/sonde2` | 11 Karten, zusammen 65/65 in K4/K5 |
| `node /tmp/raum.mjs` und `node /tmp/qa.mjs` | 3.648 Belegungen, 0 Doppelbelegungen, 0 unerreichbare Zielumfelder, 0 offene EN-Schlüssel im Abgleich |
| `node /tmp/drive.cjs` mit Playwright, anschließend `node /tmp/after.cjs` und Wiederholungen mit längerer Ladefrist | 13 Zielmessungen, alle vier Bestätigungen, Einstiege DE/EN, Touch, Split. Einzelne Startversuche liefen ins Zeitlimit. Nach einem Rendererabbruch im Stillviertel gelang der erneute Einstieg. |
| `node /tmp/mehr.cjs o3_maske o3_kessel heim` und `node /tmp/zugabe.cjs o3_sq_uhr rit` | Fehlende Viertel nachgeprüft, Fernzug zum Nordtor erreicht |
| `node /tmp/ritual.mjs` und `node /tmp/kampf.cjs rit` | Wächter des Eisens, Einzelkampf bei aktivem P2 |
| `node /tmp/solo.cjs frost touch koop` | PC EN und im Split 10,69 px Abstand, Touch DE 2,17 px Abstand |
| `node /tmp/koop.cjs koop` | Eisen hinein und zurück, wieder Gleisfuß und `splitOn = false` |
| `node --test tests/codex_qb_*.test.js` | 11 bestanden, 0 Fehler |
| `npm test` (offline) | `# pass 3017 # fail 0` · 3.019 Tests, 0 übersprungen, 2 vorhandene TODO in `tests/codex_JI_regeln.test.js:67,147`, Exit 0 |
| `git diff --cached --check` und `identify -format "%f %wx%h %b" docs/qa/codex_QB/*.png` | Keine Leerraumfehler. 33 PNGs, maximal 349.824 Bytes. |
| `npm run build` | ✓ built in 2m 33s · 2.028 Bilder in 8 Paketen. Vite meldet wie zuvor zur Laufzeit aufgelöste Bildpfade und große Chunks. |

### Endenlauf zum Nachstellen

Die Exportfunktion nimmt die Stoppflagge direkt an. So endet die Prüfung vor dem ersten K6-Auftrag.

```sh
node --input-type=module <<'JS'
import { durchspiel, K5_ENDEN } from './tools/k456/durchspiel.mjs'
for (const koop of [false, true]) for (const k5 of K5_ENDEN) {
  const r = durchspiel({ pfad: 'eisen', koop, k5, bis: 'k6_oben' })
  const flags = [...r.state.flags].filter(f => f.startsWith('bha_end_'))
  console.log(koop, r.ende5, r.epilog5, r.state.map, flags, r.fehler)
  if (r.ende5 !== k5 || !r.state.flags.has('k6_oben') || flags.length !== 1 || r.fehler.length) process.exitCode = 1
}
JS
```

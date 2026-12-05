# HR_k5_briarholt – Kapitel 5

**8/10.** Alle vier Klinikenden führen über den Sammler und den zweiten Zug bis zum Thron, solo wie im Koop. Im Journal widersprechen zwei Ziele dem jeweils erreichten Zustand. Bei Orlas Abschied und am Bahnsteig der Himmelsstadt passen einzelne Begegnungen nicht zum gespielten Verlauf. Bei einem Nebenauftrag führt das Journal zum falschen Ort. Der PR korrigiert Orlas Anwesenheit nach diesem Ausgang und die drei Journalziele.

Geprüfter Hauptstand: `c6432d9`. Der öffentliche Verlauf seit dem 3. Dezember beginnt mit dem Import `9109b6c` vom 5. Dezember. Für die Spiellogik wurden die zusammengebauten Inhalte und ihre Leser geprüft, für die jüngsten Grafikänderungen zusätzlich die tatsächlich registrierten Dateien.

## BLOCKER

Kein bestätigter Blocker. Der Kapitelbot erreichte mit Eisen aus jedem der vier Enden das Nachspiel und Kapitel 6, je einmal allein und zu zweit. Je Lauf standen drei Epilogabschnitte bereit, bei „Ein Leben ohne Schmerz“ vier. Der Gesamtbot erreichte mit Eisen und Kessel im Koop für beide Seeds 1 und 2 jeweils Kapitel 7. Die Bots automatisieren auch Aufstiege. Diese Läufe prüfen die Erreichbarkeit, die Kampfstichprobe weiter unten verwendet eigens festgelegte Ausrüstung.

## STARK

### Orla bleibt nach ihrem Abschied ansprechbar

**Fundstelle und Beleg.** „Orla verlässt dich“ steht im schmerzlosen Ende (`src/data/packs/k5_akte/case.json:1176`). Ein Orla-Eintrag hat bereits die passende Ausblendung (`src/data/packs/k5_orte/maps.json:6721`). Die Gesprächsstation in den Stillenhäusern prüfte im Hauptstand hingegen nur `bha_akt4_done`. Auch nach dem Ende lässt sich dort „Mit Orla sprechen“ wählen, auf der kalten wie der warmen Karte (`src/data/packs/k5_akte/platzierung.json:800`, `src/data/briarholtStory.js:95`). Im Bügelraum gibt es einen zweiten Eintrag nach Orlas Rettung (`src/data/packs/k5_akte/platzierung.json:1088`). Am Feuer genügt Akt 3 sogar für das persönliche Gespräch auf dem zweiten Stuhl (`src/data/lagerfeuer.js:30`, `src/data/lagerfeuer.js:325`, `src/core/Lagerfeuer.js:17`).

**Vorschlag und Änderung.** Die bereits verwendete Endmarke `bha_end_schmerzlos` blendet jetzt auch die Einwilligungsstation, die zweite Figurenplatzierung und Orlas Platz am Feuer aus. Die anderen drei Enden erlauben diese Begegnungen weiterhin. **Im PR behoben: ja.**

### Das Journal erklärt die Leitung schon in Kapitel 4 für kalt

**Fundstelle und Beleg.** Nach der Ankunft in Calderwick reicht `k4_arrived`, um das Gleis am Kronenarchiv zu lesen (`src/data/aufstieg.js:467`). Beim ersten Lesen startet dort `k6_aufstieg2`, auch vor Briarholt (`src/world/WorldSceneAktion.js:182`, `src/data/zweiterAufstieg.js:270`). Die Zusammenfassung dieses aktiven Auftrags sagt bereits „Starling sitzt oben vor dem Thron und friert, seit die Leitung aus Briarholt kalt ist“ (`src/data/zweiterAufstieg.js:315`). Am Ventil kann das zu diesem Zeitpunkt noch niemand bewirkt haben.

**Vorschlag.** Den frühen Bürgschaftsauftrag beibehalten und seine Zusammenfassung am Zustand der Leitung ausrichten. Die eigentliche Abfahrtsprüfung funktioniert. **Im PR behoben: nein.**

### Drei Journalziele schicken den Spieler zum Wurzelkranz

**Fundstelle und Beleg.** Bei „Der Preis einer leeren Kiste“ verwiesen Annahme, Entscheidung und Quittung auf `bh_wurzelkranz/bh_crowther` (`src/data/packs/k5_nebenquests/quests.json:399`, `:438`, `:451`). Der Wegweiser übernimmt ein ausdrücklich gesetztes Ziel direkt (`src/core/Guide.js:271`). Silvan Crowther steht im Labor bei [8, 3], auch auf der warmen Karte (`src/data/packs/k5_akte/platzierung.json:1182`, `src/data/packs/k5_orte/maps.json:10422`, `:10715`). Wer ihn dort aufsucht, kann den Auftrag abschließen.

**Vorschlag und Änderung.** Alle drei Karten-IDs auf `bh_labor` gesetzt. Figuren-ID, Fundorte der beiden Belege und Dialog bleiben gültig. **Im PR behoben: ja.**

### Der Klinikauftrag meldet auch Greavesends Erfolg als Sturz der Klinik

**Fundstelle und Beleg.** Der Schritt „Bring die Klinik zu Fall“ prüft allein `kapitel5_done` (`src/data/briarholtStory.js:179`). Das Ende `bha_schmerzlos` setzt diese Marke, obwohl du Greavesend die Kapsel übergibst, die Aussaatleitung öffnest und die Klinik weiter Patienten aufnimmt (`src/data/packs/k5_akte/case.json:1154`, `:1176`).

**Vorschlag.** Den gemeinsamen Schritt als Entscheidung über die Klinik benennen oder das erreichte Ergebnis je Ende anzeigen. **Im PR behoben: nein.**

### Die Himmelsstadt erinnert an einen früheren Aufenthalt auf dem Bahnsteig

**Fundstelle und Beleg.** Beim ersten Aufstieg siehst du die Stadt für einen Atemzug vom Zug und fällst nach Calderwick (`src/data/aufstieg.js:295`, `:297`). Nach K5 liest du „Derselbe weiße Bahnsteig“ und erfährst, die Wesen hätten bei der ersten Begegnung durch dich hindurchgesehen (`src/data/zweiterAufstieg.js:241`). Auch der Vorhofgegner erinnert sich an dich (`src/data/zweiterAufstieg.js:172`).

**Vorschlag.** Für den heutigen Spielweg die kurze Sicht aus dem Zug vom ersten Aufenthalt auf dem Bahnsteig unterscheiden. Die ältere Ankunftsfassung kann für passende Altstände erhalten bleiben. **Im PR behoben: nein.**

## KLEIN

### Zwölf Nebenaufträge teilen sich drei Zusammenfassungen

**Fundstelle und Beleg.** Je vier fertige Journaleinträge verwenden wortgleich „Prüfe zwei unabhängige Befunde und bestätige eine Folge.“ Innerhalb jeder Vierergruppe stimmt sogar der Richtwert überein (20, 30 oder 40 Minuten). Beispielsweise haben Gepäckschein und Wärmeschwarz dieselbe Zusammenfassung trotz verschiedener Beweisstücke (`src/data/packs/k5_nebenquests/quests.json:6`, `:82`, `:158`, `:234`). Die Angebote im Gespräch beschreiben den konkreten Fall (`src/data/packs/k5_nebenquests/dialog_zusaetze.json:43`, `:1105`). Auch beim Finale wiederholt sich der Wahl-Text von der Vorschau zur Bestätigung und im ersten Epilog (`src/data/packs/k5_akte/dialogues.json:4646`, `:4659`, `src/data/packs/k5_akte/epiloge.json:9`).

**Vorschlag.** Für die Zusammenfassung je Person oder Beweisstück einen konkreten Satz aus dem Auftrag verwenden. Bei den Enden die Vorschau von der erlebten Folge unterscheiden. **Im PR behoben: nein.**

### Die Fahrt zur Himmelsstadt hat einen Lesetext für alle vier Ausgänge

**Fundstelle und Beleg.** Am Kronenarchiv zeigt `k6_zug_hoch` den Text „Diesmal kippt der Boden nicht weg, er hebt sich“ und reist nach `hs_himmelsstadt2` (`src/data/zweiterAufstieg.js:264`, `:277`). Für den tatsächlichen Stadtwechsel Calderwick → Himmel lieferte `zwischenszeneFuer` mit jeder der vier Endmarken `null` (`src/world/WorldSceneAktion.js:240`, `src/data/zwischenszenen.js:192`). Die endabhängigen Zeilen zur Kälte, Verwahrung, Schmerzlosigkeit und Wahl laufen erst auf der Küstenfahrt nach Varrowmouth (`src/data/zwischenszenen.js:169`). Der vorhandene Aufstiegstext passt inhaltlich zu allen vier Wegen.

**Vorschlag.** Falls der Abschied aus Briarholt auch beim zweiten Aufstieg sichtbar werden soll, je Ausgang eine kurze Einstellung vor dem gemeinsamen Zugtext vorsehen. **Im PR behoben: nein.**

### Am Kutschenhof wechselt das Fahrzeug

**Fundstelle und Beleg.** Hinter dem Archiv sitzt du auf einer Kiste im Frachtzug (`src/data/calderwickStory.js:326`). Die Zwischenszene fährt mit der Fracht bis zum Kutschenhof (`src/data/zwischenszenen.js:149`). Frosts anschließendes Gespräch beginnt „Die Kutsche hält unter einem niedrigen Dach“ (`src/data/packs/k5_akte/dialogues.json:3755`).

**Vorschlag.** Den ersten Satz bei der Redaktion an die gespielte Fahrt anschließen. **Im PR behoben: nein.**

## Grafikbestand

| Im Spiel | Befund am geprüften Stand |
| --- | --- |
| Passanten und Auftraggeber | Die zehn Rollen in `BH_FIGUREN` wählen eigene `bhp_*`-Laufblätter. Daneben ergänzt der Pool Gäste der Laternennacht. Drei Briarholt-Auftraggeber verwenden Festgast-Blätter, darunter Postbotin Henni Lark und die Glasgärtnerin (`src/data/stadtLeben.js:17`, `:68`, `src/world/assets.js:3535`, `src/data/nebenaufgabenSheets.js:18`). |
| Gegenstandsicons | Vier `bha_*` und elf `bho_*` haben eigene Dateischlüssel. Die Aliasliste nennt alte Leihbilder, die Laufzeit löscht diese Zuordnungen wieder (`src/world/assets.js:3010`, `:3519`, `:3524`). Im aktuellen Verlauf erhielten Heizvorrat, Laborschlüssel, Kurgastmarke, Palmhausdattel, Rücklaufstreifen und Ventilschlüssel neue PNGs (`6ef3dab`). Für die übrigen dokumentiert der Generator die Bearbeitung der Ausgangsbilder, etwa Pflanzenkapsel plus Messing für den Kapselhalter und Sudflasche plus Opal für das Kondensatglas (`tools/art/varianten/items.py:30`, `:76`–`89`). |
| Zehn Engel und Sammler | Auf der Karte lädt das Spiel eigene Lauf-PNGs je Engel (`src/world/assets.js:3240`). Der alte Umfärber bricht vor der Bilderzeugung ab (`tools/art/claude_code/s1b_figuren.py:8`). Im Kampf laden sie zehn eigene `hg_battle_<pfad>__s1`-PNG mit dem Animationsraster der Pfadgestalt. Auch der Sammler hat ein registriertes eigenes Blatt (`src/data/seq1Beyonder.js:111`, `src/data/skriptSheets.js:238`, `:243`, `src/world/assets.js:3627`). |
| Grenz- und Engelswächter | Beide verwenden die Grenzwächterfamilie. Die zehn Pfade haben je eine `__w_`- und eine geweihte `__wt_`-Fassung. Der Generator übernimmt für die zweite Fassung das Pfadbild und bearbeitet dessen Frames. Beide erben Raster und Animationen (`src/data/seqHoch.js:53`, `:405`, `src/world/assets.js:3605`, `tools/art/claude_code/waechter_varianten.py:97`). |
| Code-Silhouetten | Der Weltaufbau kann bei fehlender Figur aus der NPC-Palette ein 16 × 32 großes Laufbild pro Frame zeichnen. Vorhandene Texturen werden zuerst erkannt (`src/world/WorldSceneAufbau.js:219`, `src/world/textures.js:450`). Die fallende Figur in den Himmels-Zwischenszenen wird ebenfalls gezeichnet (`src/ui/Zwischenszene.js:235`, `:416`). Das sind zwei verschiedene Verwendungen. |

## Balance-Blick

Fünf Seeds (1–5) je Tabellenfeld, Normal, Eisen solo bzw. Eisen/Kessel im Koop, 60 % Verdauung und aktivierte Gestalt. Beide trugen die in Briarholt erhältliche kalte Handhabe, Archivlanze auf Sequenz 3 bzw. Gleishammer auf Sequenz 2 und den Heilvorrat aus `party`. Spieler 1 hatte 300 bzw. 381 maximale LP. Für den Grenzwächter wurde der tatsächliche Eisen-Ritualschritt mit Weltwandel gesetzt. Auf Sequenz 2 zählten die bereits vollzogenen Weltwandel der beteiligten Pfade. In der Himmelsstadt war die Narbe aktiv. Die Treffer- und Abwehrfolgen stammen aus `tools/sim/spaet.mjs:26`, `:37`. Das Modell trifft Timing-Entscheidungen vorab und misst den Vorteil eines größeren manuellen Ausweichfensters nur eingeschränkt (`src/data/packs/k5_orte/artifacts.json:3`, `src/core/Narbe.js:5`).

| Gegner | Seq 3 solo | Seq 3 Koop | Seq 2 solo | Seq 2 Koop |
| --- | ---: | ---: | ---: | ---: |
| Konrad Vass, Briarholts Eisen-Engel | 0/5 | 0/5 | 0/5 | 0/5 |
| Grenzwächter im Aufstieg 3 → 2 | 5/5 | 5/5, nur Prüfling | bereits absolviert | bereits absolviert |
| Sammler der Linie | 5/5 | 5/5 | 5/5 | 5/5 |
| Schaffner ohne Gesicht | 5/5 | 5/5 | 5/5 | 5/5 |
| Lastnieter des Vorhofs / Heiliger der Höfe | jeweils 5/5 | jeweils 5/5 | jeweils 5/5 | jeweils 5/5 |

Die 1.850 LP sind der **Grundwert** des Grenzwächters. Im Eisenritual waren es **18.519 LP**, auch im Koop. Die Prüfung erzwingt einen Einzelkampf und verhindert den Sieg vor Runde 15. Alle zehn Kämpfe endeten in Runde 15 (`src/data/sequenzen.js:44`, `src/data/seqHoch.js:44`, `:173`, `src/core/SeqHoch.js:241`, `src/core/Combat.js:68`, `:81`, `src/core/CombatGruppe.js:32`). Konrad hatte dagegen auf Sequenz 2 mit diesen Weltwandeln 40.040 bzw. 78.848 LP. Seine Sequenz-1-Schadensschranke ließ jedem Spieler 8 % Schaden, und die Gestalt übersprang den Bosskampf nicht (`src/data/seq1Beyonder.js:112`, `src/core/CombatGegner.js:33`, `src/core/Pathways.js:1313`). Der optionale Kampf sperrt den Aufstieg nach K6 nicht. Auf Sequenz 3 brauchte Eisen solo im Vorhof sechs, gegen den Heiligen sieben bis acht Runden (`src/data/zweiterAufstieg.js:169`, `:176`).

**Vorschlag.** Den Grenzwächter bei manuellen Vergleichen aus dem Ritual starten. Wer die Härte der zehn optionalen Engel bewertet, sollte auch die Sequenz-1-Partie und den nachfolgenden Grat testen. Aus diesen fünf Seeds folgt keine Änderung der Kampfwerte.

## Geprüft, kein Fehler

- **Questkette und Verweise.** Sackgassenanalyse der aufgebauten Inhalte mit Code-Flags: für die 19 Aufträge mit Briarholt-Präfix kein unerreichter Start, Schritt oder Ausgang. Die allgemeine Verweisprüfung lieferte null Fehler. Zusätzlich wurden die festen Schrittziele gegen die Figuren und Interaktionen der jeweiligen Karte geprüft. Der allgemeine Prüfer allein erkennt Crowthers falsche Zuordnung nicht (`tools/sackgassen.mjs:104`, `tools/verweise.mjs:76`, `src/core/Guide.js:245`). Das im Kapitelbot offene Lieferziel für drei beschlagene Glasscherben hat reale Materialquellen (`src/data/nebenaufgaben.js:475`, `src/data/packs/vorrat_gegner/zonen_vorschlag.json:750`).
- **Flags und Bosszugang.** Für deklarative Lese-Bedingungen mit den geprüften K5-/BH-Präfixen fand sich jeweils ein Setzer. Viele einmalige Lesemarken werden zusätzlich über `done_flag` vom allgemeinen Interaktionscode gelesen (`src/world/WorldSceneAktion.js:182`). Leitung lesen und Klinikende öffnen den Sammler. Der Sieg öffnet das Ventil auf beiden Verteilanlagen-Karten (`src/data/briarholtStory.js:144`–`156`).
- **Patienten und Schluss.** Orla verlangt Rückgabe, Beatrice Verwahrung. Ihre sechs Angebotsantworten und beide Wiederkehrtexte sind unterschiedlich. Auch ein abweichendes Angebot setzt den Willen der Patientin, löscht die beiden anderen Marken und beendet weitere Angebote (`src/data/briarholtStory.js:49`, `:54`, `:88`–`96`). Die vier Bestätigungsknoten setzen je ihr Ende. Abschluss, Belohnung und Epilog werden einmal angewendet (`src/data/briarholtStory.js:160`, `tests/k456_durchspiel.test.js:21`).
- **Abfahrt.** Warme Leitung, weniger als fünf Bürgen oder fehlender Schaffnersieg verhindern den regulären Aufstieg. Die Tür verlangt Klinikende, kalte Leitung, gelesenen Gleishinweis und fünf Bürgschaften. Der Zug kontrolliert den persönlichen Sieg im Koop. Sequenz 3 ist ein Journalziel und die Schadensschranke des Schaffners, keine zusätzliche harte Sequenzprüfung am Zug. Auf dem Grat und bei Starling gilt die Kampfschranke 2 (`src/data/zweiterAufstieg.js:188`, `:199`, `:215`, `:273`–`278`, `:319`; `src/core/CombatGegner.js:33`).
- **Rang, Bestiar und Sprache.** Rollen, Kampfnamen und Charakteristiken der zehn Engel beziehen den Titel aus Sequenz 2. Das Bestiar beschreibt die Schwelle für Blenden und Verwirren getrennt. Der Wortlaut „Der Thron ist leer“ gehört zum Ehrenplatz beim Salzsegen (`src/data/seq1Beyonder.js:94`–`112`, `src/core/Bestiar.js:100`, `src/data/packs/feste_leben/geplauder.json:540`). Sichtbare Textfelder der aufgebauten K5-/BH-Objekte, Engel und Patienten wurden mit dem zusammengeführten EN-Wörterbuch und dem Spiel-Lookup geprüft. Kein unbeantworteter Lookup in diesen Feldern. Bei der Anredeprüfung ist „Welches Vertrauen meinen Sie?“ eine Patientennotiz an die Verwaltung (`src/data/packs/k5_nebenquests/lesestuecke.json:370`, `src/i18n/woerterbuch.js:5`, `src/core/I18n.js:97`). Die Änderungen betreffen ausschließlich Karten-IDs und Sichtbarkeitsbedingungen.

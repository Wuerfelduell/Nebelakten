# HW_balance_gestalt_waffen · Mythische Gestalt, Waffen und Artefakte

**Urteil · 8/10.** Eine gute Waffe lohnt sich bis Seq 1. Sie trägt den Grundangriff und ältere Waffenfertigkeiten auch in Gestalt. Die Verwandlung schützt bei allen zehn Pfaden. Ihr offensiver Wert hängt davon ab, welche Fertigkeit du einsetzt und ob dein Build das Schadenslimit des Gegners bereits erreicht. Die wichtigsten Befunde betreffen die Gestalt von Spieler 2 und die Schadensansage beim Verwandeln.

Die Kämpfe wurden am 06.12.2026 auf `main` bei `a2877d8bae567978106662949122f4e5ba2a84aa` gemessen. Der anschließende Abgleich bis zur PR-Basis `da913851` ergab Änderungen an der Darstellung und den Tests der Bossszenen sowie an Bestiarkarten und Asset-Zuordnungen. Die ausgewertete Kampflogik und die Gegenstandsdaten sind in beiden Ständen identisch. Im öffentlichen Verlauf seit 03.12. beginnen die relevanten Kampfmodule beim Import `9109b6c4`. Die jüngeren Änderungen habe ich an ihren Aufrufern geprüft, insbesondere die geänderten Gamepad-Hinweise im HUD, die Bossinszenierung und Ismays Duell. Die Messungen verwenden die zusammengebauten Inhalte und die normalen Spielregeln. Der PR enthält den Bericht und drei Messskripte. Quellen: `src/ui/UiHud.js:145`, `src/data/bossSzenen.js:29`, `src/data/zweiterAufstieg.js:199`, `src/data/varrowmouthFinale.js:349`, `tests/helpers.js:30`.

## Befunde nach Schwere

### STARK · Spieler 2 kann die Engelsgestalt in der Welt unbegrenzt halten

**Fundstelle und Beleg.** Spieler 1 regeneriert in Gestalt keine Nerven. Spieler 2 erhält bei ausgeschalteter Geistsicht zuerst die normale Regeneration, dann werden die Kosten der Gestalt abgezogen. Zwei Eisen-Engel auf Seq 2 beginnen mit je 30 Nerven und 0 Unruhe. Nach zehn Weltsekunden hat Spieler 1 rund 15 Nerven, Spieler 2 rund 109. Beim nächsten Tick fällt die erste Gestalt ab. Die zweite bleibt auch nach einer Minute aktiv. Auf Seq 2/1 kommt nach dem Aktivieren keine weitere Gestalt-Unruhe hinzu. Auf Seq 4/3 greift die Unruhegrenze weiterhin. Quellen: `tools/balance/hw-welt.mjs:44`, `src/core/GameState.js:1014`, `src/core/GameState.js:1023`, `src/core/Party.js:218`, `src/core/Pathways.js:1304`.

**Vorschlag · Sicherheit hoch.** Dieselbe Bedingung für die natürliche Nervenregeneration in beiden Spielerrollen verwenden. Vor Starling und Ismay müsste Spieler 2 den Weg zum Kampf ebenfalls einplanen. Der Trefferwert, die Rundengrenze und die Dauer der Gestalt im Bosskampf bleiben bei gleichem Eintrittszustand gleich. **Im PR behoben: nein.**

### STARK · Auf der gemeinsamen Karte entscheidet Spieler 1 über die Gestaltwirkung von Spieler 2

**Fundstelle und Beleg.** Ein Letternläufer in der Alten Setzerei kommt dem zweiten Ermittler nahe. Sind beide auf Eisen, Seq 3, und nur Spieler 2 ist verwandelt, liefert die Sichtprüfung der gemeinsamen Karte `false`, die persönliche Sicht von Spieler 2 hingegen `true`. Bei vertauschten Gestalten kehrt sich das Ergebnis um. Der Gegnercode ermittelt die nächststehende Figur, prüft die Aura aber am gemeinsamen Zustand. Auch die Übergabe an den Kampf enthält keine Spielernummer. Dadurch kann Spieler 2 einen regulären Kampf auslösen oder von der Gestalt eines abseits stehenden Partners profitieren. Quellen: `src/data/packs/vorrat_gegner/zonen_vorschlag.json:32`, `src/world/WorldScene.js:92`, `src/world/Roamers.js:159`, `src/world/Roamers.js:185`, `src/world/Roamers.js:360`, `src/world/WorldSceneAktion.js:402`, `tools/balance/hw-welt.mjs:73`.

**Vorschlag · Sicherheit hoch.** Bei Sichtprüfung und Kontakt die bereits ermittelte Spielerrolle für Gestalt, Furcht und Sofortsieg durchreichen. Wetherby, Sammler, Starling und Ismay sind als Bosse ausdrücklich ausgenommen. Der Effekt würde die gewöhnlichen Begegnungen auf dem Weg dorthin betreffen. **Im PR behoben: nein.**

### STARK · Die Ansage „waffenunabhängig und weit stärker“ kann zur schlechteren Attacke raten

**Fundstelle und Beleg.** Eisen, Seq 4, 60 % Verdauung, verbranntes Zepter, keine zusätzlichen Artefakte. Gegen Wetherby zeigt Nietenfaust bei perfektem Takt **1.960 Schaden als Mensch und 992 in Gestalt**. Die beiden menschlichen Treffer nutzen je 150 % des effektiven Waffenangriffs und den Okkultbonus des Zepters. In Gestalt gilt je Treffer der feste Grundwert 75. Der Gestaltbonus ist eingerechnet. Der Grundangriff und ältere Fertigkeiten ohne eigene Gestaltfassung nutzen die Waffe weiter. Quellen: `tools/balance/hw_gestalt.mjs:211`, `src/core/Pathways.js:1259`, `src/data/packs/sequenzen/faehigkeiten2.json:1336`, `src/data/halbgottFertigkeiten.js:26`, `src/core/Pathways.js:538`, `src/core/CombatFertigkeit.js:103`, `src/core/Combat.js:176`, `src/core/Combat.js:257`.

**Vorschlag · Sicherheit hoch.** Die Ansage auf die Fertigkeiten mit eigener Gestaltfassung und deren festen Grundschaden beziehen. Die Vorschau im Kampf kann für das aktuelle Ziel den tatsächlichen Wert anzeigen. Gleicher Informationsgewinn beim Sammler, am Thron und gegen Ismay, ohne ihre Kampfwerte anzutasten. Bei Umsetzung den DE-Schlüssel und seine EN-Übersetzung gemeinsam aktualisieren. **Im PR behoben: nein.**

### KLEIN · Die Maskenprüfung akzeptiert unterbrochene Gestaltzeit

**Fundstelle und Beleg.** Vor dem Aufstieg von Seq 3 auf 2 verlangt der deutsche Ritualtext „90 Sekunden am Stück“. Nach 45 Sekunden in Gestalt, 140 Sekunden Erholung als Mensch und nochmals 45 Sekunden in Gestalt schaltet der Grenzwächter frei. Der Timer pausiert, sobald die Bedingung entfällt. Die englische Übersetzung verlangt bereits nur die Gesamtdauer. Quellen: `tools/balance/hw-welt.mjs:60`, `src/data/seqHoch.js:123`, `src/core/SeqHoch.js:65`, `src/core/SeqHoch.js:284`, `src/core/SeqHoch.js:300`, `src/i18n/en/hoch_rituale.json:20`.

**Vorschlag · Sicherheit hoch.** Im Ritualtext „insgesamt 90 Sekunden“ angeben und den EN-Schlüssel mitziehen. Das erhält den gegenwärtigen Zugang zum Grenzwächter und die Ausgangslage für die folgenden Engel und Starling. **Im PR behoben: nein.**

### KLEIN · Das Lexikon setzt die Nervenschwelle um 15 zu niedrig an

**Fundstelle und Beleg.** Im deutschen und englischen Lexikon reichen angeblich 15 Nerven zum Annehmen. Bei 15 bis unter 30 weist `formBlock()` den Wechsel ab. Erst ab 30 ist die Taste bei sonst erfüllten Bedingungen freigegeben. Die Schwelle 15 gehört zum Abfallen der bereits aktiven Form. Quellen: `src/data/lexikon.js:122`, `src/i18n/en/lexikon.json:46`, `src/core/Pathways.js:223`, `src/core/Pathways.js:1233`, `src/core/Pathways.js:1306`.

**Vorschlag · Sicherheit hoch.** Beide Schwellen im Lexikon mit ihrer Funktion angeben und den EN-Schlüssel mitziehen. Vor Wetherby und den späteren Bossen kann der Spieler damit verlässlich planen, ob er zuerst Nerven auffüllen muss. **Im PR behoben: nein.**

### KLEIN · Die Kostenanzeige vermischt Aktivierung und laufenden Verbrauch

**Fundstelle und Beleg.** Der Pfad-Tab verspricht auf Seq 2/1 „Unruhe macht sie dir nicht mehr“. Pro Aktivierung berechnet das Spiel auf Normal trotzdem 5 Unruhe. Nur der laufende Unruhezuwachs entfällt. Eine Minute in der offenen Welt kostet Spieler 1 rechnerisch 90 Nerven, solange er die Gestalt halten kann. Eine Minute im regulären Solo- oder gemeinsamen Koop-Kampf kostet durch diesen Timer null. Im getrennten Pfadviertel kann die Hauptwelt weiterlaufen, wenn nur die zweite Hälfte kämpft. Beim Übergang pausiert die Welt. Die Kampfszene treibt die Uhr mit `tickClock` weiter, während `tickForm` am Welttick hängt. Fähigkeitskosten, gegnerischer Nervenentzug und Rundenflüche wirken im Kampf eigenständig. Quellen: `src/core/Pathways.js:1249`, `src/ui/UiNotizbuchReiter.js:590`, `src/world/WorldSceneAktion.js:439`, `src/world/WorldScene.js:357`, `src/world/CombatScene.js:139`, `src/core/GameState.js:1037`, `src/core/Pathways.js:738`, `src/core/CombatRunde.js:65`, `src/data/varrowmouthFinale.js:355`.

**Vorschlag · Sicherheit hoch.** In der DE- und EN-Hilfe die einmalige Aktivierungsunruhe und die Kosten je Sekunde in der laufenden Welt getrennt ausweisen. Das erklärt den Vorteil einer Aktivierung unmittelbar vor Wetherby ebenso wie die Zeit zum Lesen von Ismays Kampfmenü. Die Folgebosse behalten ihre bisherige Stärke. **Im PR behoben: nein.**

## Was eine Verwandlung kostet

| Sequenz | Zugang und dauerhafter Schaden durch FORM_REIFE | Aktiver Bonus durch FORM_KAMPF | Unruhe auf Normal | Begrenzung für Spieler 1 bei 0 Startunruhe |
|---|---|---|---|---|
| 4 | ab 50 % Verdauung, ×1,10 | ×1,30 Schaden, ×0,80 erlittener Schaden | +5 beim Annehmen, dann +1,5/s | frühestens nach rund 63,3 s Kontrollverlust allein durch die Gestalt |
| 3 | sofort nach Aufstieg, ×1,10 | wie Seq 4 | +5, dann +0,7/s | rund 135,7 s bis Kontrollverlust allein durch die Gestalt |
| 2 | sofort, ×1,10 | wie Seq 4 | +5, dann 0/s | Nerven begrenzen die Dauer |
| 1 | sofort, ×1,10 | wie Seq 4 | +5, dann 0/s | Nerven begrenzen die Dauer |

Alle zehn Pfade brauchen zum Annehmen mindestens **30 Nerven und weniger als 15 Unruhe**. Ablegen geht sofort. Es gibt keinen festen Cooldown. Drei Aktivierungen direkt hintereinander bringen die Unruhe auf Normal von 0 auf 15 und sperren die vierte. Spieler 1 verbraucht in der Welt 1,5 Nerven/s. Unter 15 Nerven fällt die Gestalt beim nächsten Tick ab. Seine nutzbare Dauer ergibt sich näherungsweise aus dem kleineren Wert von (Startnerven − 15) / 1,5 und der Zeit bis 100 Unruhe. Tee senkt nur Unruhe oberhalb des Gestaltanteils. Dieser Anteil kann nach dem Ablegen natürlich abklingen. Schwierigkeitsgrad, andere Belastungen und laufende Effekte verändern die Frist. Die gewöhnliche Halbierung des Unruhezuwachses ab Seq 5 greift beim Gestaltanteil nicht. Bei Kontrollverlust sinken LP auf rund 40 % des Maximums, Nerven auf 30, Geld um ein Fünftel und Verdauung um bis zu 20 Prozentpunkte. Getragene Ausrüstung kann korrumpieren. Reife gilt in beiden Formen, die Verwandlung allein entspricht gegen regulär verrechnete Treffer 25 % mehr effektivem Leben. Quellen für Text und Tabelle: `src/core/Pathways.js:215`, `src/core/Pathways.js:225`, `src/core/Pathways.js:232`, `src/core/Pathways.js:437`, `src/core/Pathways.js:693`, `src/core/Pathways.js:706`, `src/core/Pathways.js:735`, `src/core/Pathways.js:1233`, `src/core/Pathways.js:1249`, `src/core/Pathways.js:1284`, `src/core/Pathways.js:1304`, `src/core/GameState.js:909`, `src/core/Schwierigkeit.js:12`.

**Bedienung.** In der Welt schaltet Spieler 1 mit **0**, Spieler 2 mit **Ziffernblock-Komma**. Die Leiste ergänzt nach der Freischaltung einen Gestaltplatz. Auswahl am Gamepad und Anklicken führen zum selben Umschalter wie der Pfad-Tab. Bei geeigneten Weltgegnern kann bereits der Anblick zum Sofortsieg führen. Einen nichtokkulten Polizeigegner so zu erschrecken kostet 3 Ansehen. Bosse, Übung, Spiegel und Gegner mit Mindestsequenz sind ausgenommen. Quellen: `src/world/WorldSceneSpieler.js:75`, `src/ui/UiHud.js:331`, `src/ui/UiHud.js:405`, `src/ui/UiHud.js:439`, `src/ui/UiNotizbuch.js:178`, `src/core/Pathways.js:1223`, `src/core/Pathways.js:1313`, `src/world/WorldSceneAktion.js:402`.

## Woraus der Schaden der zehn Gestalten entsteht

Je Zelle steht **Trefferzahl × fester Grundschaden** der neu erlernten Hauptfertigkeit (`skill`), vor Trefferqualität, Passiven, Schutz und Rundenlimit. Dies ist genau ein Einsatz. Die Hauptfertigkeit kostet auf Seq 4 fünf, danach sechs Konzentration. Zusätzliche Fertigkeiten, Brand und der abschließende Grundangriff fließen erst in die anschließenden Rundentabellen ein. Die Weltzeitspalte gibt für Seq 4/3/2/1 die erste volle Sekunde an, an der die Gestalt endet. Diese isolierte Zeitmessung beginnt solo mit vollen Nerven, Revolver, ohne weitere Ausrüstung und ohne Geistsicht. Auf Seq 4 endet sie bei allen zehn Pfaden durch Kontrollverlust, auf Seq 3 bei allen außer Eisen. Bei den übrigen Messungen gehen zuerst die Nerven aus. Ein ausgerüsteter Charakter kann mit dem Nervenvorrat seiner konkreten Ausrüstung länger oder kürzer durchhalten. Die vier Zeilenangaben je Pfad folgen der Spaltenreihenfolge. Die Dateien stehen in `src/data/packs/sequenzen/`. Quellen für Weltzeiten, Namen und Treffer: `tools/balance/hw-welt.mjs:26`, `src/core/Pathways.js:187`, `src/data/sequenzen.js:123`, `src/data/faehigkeiten.js:41`, `src/data/halbgottFertigkeiten.js:26`, `src/data/halbgottFertigkeiten.js:103`, `src/core/Pathways.js:539`.

| Pfad · Gestalt | Seq 4 | Seq 3 | Seq 2 | Seq 1 | Weltsekunden (4/3/2/1) | Fertigkeitsdaten (Datei:Zeile) |
|---|---:|---:|---:|---:|---|---|
| Laterne · Leuchtgestalt | 1×315 | 1×413 | 1×532 | 1×693 | 64/136/208/230 | `seq_4_bis_1.json:14,72,128,181` |
| Faden · Nahtgespinst | 4×68 | 4×88 | 4×114 | 4×148 | 64/136/231/255 | `seq_4_bis_1.json:238,292,341,390` |
| Maske · Hundertmiene | 3×110 | 3×143 | 3×185 | 3×240 | 64/136/203/225 | `seq_4_bis_1.json:443,497,546,595` |
| Echo · Hohlklang | 1×252 | 1×329 | 1×427 | 1×553 | 64/136/255/281 | `seq_4_bis_1.json:651,705,757,806` |
| Kessel · Siedeleib | 2×126 | 2×161 | 2×210 | 2×280 | 64/136/195/215 | `seq_4_bis_1.json:859,916,968,1020` |
| Eisen · Nietkoloss | 2×165 | 2×215 | 2×279 | 2×363 | 64/134/167/189 | `seq_4_bis_1.json:1079,1132,1180,1228` |
| Schlüssel · Türhüter | 3×105 | 3×137 | 3×177 | 3×231 | 64/136/195/215 | `seq_4_bis_1.json:1280,1334,1383,1432` |
| Waage · Gewichtsträger | 2×140 | 2×175 | 2×231 | 2×301 | 64/136/199/219 | `neue_pfade.json:237,293,341,389` |
| Moor · Torfleib | 2×210 | 2×273 | 2×357 | 2×462 | 64/136/203/223 | `neue_pfade.json:669,726,774,822` |
| Uhr · Pendelgestalt | 2×140 | 2×175 | 2×231 | 2×301 | 64/136/227/256 | `neue_pfade.json:1098,1152,1201,1250` |

Die Laterne verdoppelt heiligen Grundschaden gegen Okkultes. Auf Seq 4 kommen beim Dochtgericht bis zu drei Brandrunden mit je 48 hinzu. Die Rückstandslauge des Kessels bringt bis zu drei Runden mit je 72. Brand hat einen eigenen Rechenweg, vorhandener Brand kann ersetzt werden. Die Waage und die Uhr zeigen dieselben Grundwerte, haben aber andere Nebeneffekte, Verteidigung und Nervenkosten. Der Torf-Retter als dritte Moor-Fertigkeit gewährt einen eigenen Schutzmechanismus. Quellen: `src/core/Combat.js:179`, `src/core/CombatRunde.js:84`, `src/data/halbgottFertigkeiten.js:34`, `src/data/packs/sequenzen/seq_4_bis_1.json:14`, `src/data/packs/sequenzen/seq_4_bis_1.json:859`, `src/core/Pathways.js:145`, `src/core/Pathways.js:164`, `src/data/packs/sequenzen/faehigkeiten2.json:2139`.

## Bosskämpfe mit erreichbarer Ausrüstung

**Messgröße.** Pro Lauf zählen die tatsächlich entfernten Gegner-LP geteilt durch alle begonnenen Runden, auch bei Niederlage. Eine Tabellenzelle ist das gerundete arithmetische Mittel aus vier identischen Startwerten (1–4) pro Vergleich. Jeder Eintrag `Schaden (Siege)` nennt Siege von vier. Eine Niederlage kann hohen Rundenschaden haben. Die letzte Spalte nennt Start-LP, Startnerven und den persönlichen Schadensfaktor mit Waffe und Gestalt. Quellen aller Zellen: `tools/balance/hw_gestalt.mjs:22` (Profile), `tools/balance/hw_gestalt.mjs:36` (Ziel und Stufe), `tools/balance/hw_gestalt.mjs:138` (Kampf), `tools/balance/hw_gestalt.mjs:157` (Mittel, Siege und Schutz), `src/core/Pathways.js:472`, `src/core/GameState.js:909`.

- **W** trägt verbranntes Zepter, Zylinder des Obersetzers, Aschemantel, Glutsiegel, Splitter der Krone und Sturzherz. **WG** verwandelt dieselbe Figur. Dieser Vergleich isoliert die Gestalt.
- **G** nimmt mit derselben Kleidung und freien Händen Gestalt an. **GA** fügt die beiden Artefakte hinzu. GA → WG misst die Waffe bei unveränderten Artefakten. Bei **Moor** ist das eigene Ritualrelikt in allen Varianten dabei. Die Messfigur hat für die Reliktziehung einen Siegzähler von 50. Sie zersetzt fünf verschiedene Dunscar-Gegenstände mit der Ritualfunktion. Das Relikt ist ein konkreter möglicher Wurf. Quellen: `src/core/Seq4.js:759`, `src/core/Seq4.js:781`, `src/core/Artifacts.js:29`, `tools/balance/hw_gestalt.mjs:41`.
- **A** ist eine Alternative ohne das seltene Zepter. Sie kombiniert Richterstab, Nebelpanzer, Stollenhelm und Lohnherz in Gestalt. Das ist ein ausgebautes Profil. Ein deutlich billigeres Ladenpaar folgt weiter unten. Die zusätzliche Offensive mit fünf Artefakten, **O/OG**, wird in jedem Lauf separat geprüft. Quellen: `src/data/preisAbgleich.js:86`, `src/data/dunscarZirkel.js:150`, `src/data/dunscarZirkel.js:187`, `tools/balance/hw_gestalt.mjs:14`.

Die Figuren bleiben auf ihrem jeweiligen Pfad und beginnen ausgeruht, mit 60 % Verdauung auf Normal. Die offensive Spielweise gibt Konzentration für Treffer und frischen Brand aus, nutzt Heilmittel unter halben LP und schließt mit dem Grundangriff ab. Reine Schutz-, Heil- und Kontrollaktionen werden dabei unterschätzt. Schwächungsflags gegen Ismay, Romanze, Haustiere, Rufbindung und vorbereitende Weltfähigkeiten gehören nicht zu den Solo-Profilen. W/G/GA/WG setzen Besitz seit den betreffenden Städten voraus. Eine isolierte Figur ohne Waffe dient nur dem Vergleich. Das Ergebnis sagt nichts über die allgemeine Siegquote eines Pfades aus. Quellen: `tools/balance/hw_gestalt.mjs:41`, `tools/balance/hw_gestalt.mjs:78`, `tools/balance/hw_gestalt.mjs:91`, `tools/balance/hw_gestalt.mjs:122`, `tests/helpers.js:150`, `src/core/Talents.js:141`, `src/data/varrowmouthFinale.js:360`.

Wetherby und der Sammler haben eine Schadensgrenze von 20 % des skalierten Lebens je Spielrunde, Starling und Ismay von 10 %. Die K4-Sturznarbe gehört zum Spielstand. Gegen Wesen von oben erhöht sie ausgeteilten Schaden um 15 % und erlittenen um 10 %. Auf Seq 2/1 ist **ein Weltwandel** eingerechnet. Er erhöht Gegner-LP um 30 % und den Grundschaden der ersten Angriffsreihe um 20 %. Starlings Fahrschein führt direkt zu seiner Gestalt, halbiert das Startleben und damit auch den absoluten Rundendeckel. Seq 1 ist vor Ismay auf einer ausgebauten Route möglich, sofern kein Verzicht vorliegt. Der normale Durchspielbot begrenzt sich in K1–K7 auf 7/5/4/3/3/2/2. Quellen: `src/data/calderwickStory.js:51`, `src/data/briarholtStory.js:23`, `src/data/zweiterAufstieg.js:199`, `src/data/starlingBogen.js:153`, `src/data/varrowmouth.js:223`, `src/data/varrowmouthFinale.js:349`, `src/data/aufstieg.js:19`, `src/core/Narbe.js:13`, `src/data/seqHoch.js:59`, `src/core/SeqHoch.js:181`, `src/core/CombatGruppe.js:15`, `src/core/CombatGruppe.js:29`, `src/data/pfadviertel.js:162`, `src/core/SeqHoch.js:85`, `tools/durchspiel/bot.mjs:387`.

### K4 · Wetherby · Seq 4

9.800 Gegner-LP, Rundengrenze 1.960. Mit fünf offensiven Artefakten und Zepter erreichen alle zehn Pfade in O und OG jeweils 1.960 Schaden/Runde und vier Siege von vier.

| Pfad | W | G | GA | WG | A | WG · LP / Nerven / erlittener Anteil |
|---|---:|---:|---:|---:|---:|---:|
| Laterne | 1.960 (4) | 1.517 (4) | 1.517 (4) | 1.960 (4) | 1.517 (4) | 1.162 / 231 / 0,290 |
| Faden | 1.960 (4) | 857 (4) | 1.797 (4) | 1.960 (4) | 1.797 (4) | 1.124 / 267 / 0,323 |
| Maske | 1.960 (4) | 406 (4) | 994 (4) | 1.960 (4) | 1.089 (4) | 1.140 / 231 / 0,323 |
| Echo | 1.960 (4) | 401 (4) | 1.960 (4) | 1.960 (4) | 1.007 (4) | 1.124 / 288 / 0,323 |
| Kessel | 1.960 (4) | 285 (0) | 845 (4) | 1.960 (4) | 1.356 (4) | 1.170 / 218 / 0,323 |
| Eisen | 1.960 (4) | 517 (4) | 1.112 (4) | 1.960 (4) | 1.269 (4) | 1.224 / 191 / 0,233 |
| Schlüssel | 1.960 (4) | 393 (4) | 1.439 (4) | 1.960 (4) | 1.089 (4) | 1.140 / 218 / 0,323 |
| Waage | 1.960 (4) | 132 (0) | 441 (4) | 1.960 (4) | 891 (4) | 1.156 / 225 / 0,274 |
| Moor | 1.960 (4) | 1.157 (4) | 1.960 (4) | 1.960 (4) | 1.960 (4) | 1.286 / 230 / 0,245 |
| Uhr | 1.960 (4) | 931 (4) | 1.633 (4) | 1.960 (4) | 1.633 (4) | 1.140 / 260 / 0,323 |

### K5 · Sammler der Linie · Seq 3

10.500 Gegner-LP, Rundengrenze 2.100. Mit fünf offensiven Artefakten und Zepter erreichen alle zehn Pfade in O und OG jeweils 2.100 Schaden/Runde und vier Siege von vier.

| Pfad | W | G | GA | WG | A | WG · LP / Nerven / erlittener Anteil |
|---|---:|---:|---:|---:|---:|---:|
| Laterne | 2.100 (4) | 1.114 (4) | 1.417 (4) | 2.100 (4) | 1.625 (4) | 1.182 / 261 / 0,261 |
| Faden | 2.100 (4) | 844 (4) | 1.633 (4) | 2.100 (4) | 1.925 (4) | 1.142 / 291 / 0,290 |
| Maske | 2.100 (4) | 497 (4) | 1.065 (4) | 2.100 (4) | 1.167 (4) | 1.160 / 253 / 0,290 |
| Echo | 2.100 (4) | 875 (4) | 2.100 (4) | 2.100 (4) | 1.167 (4) | 1.142 / 322 / 0,290 |
| Kessel | 2.100 (4) | 467 (4) | 1.187 (4) | 2.100 (4) | 1.625 (4) | 1.192 / 246 / 0,290 |
| Eisen | 2.100 (4) | 637 (4) | 2.100 (4) | 2.100 (4) | 1.500 (4) | 1.250 / 215 / 0,210 |
| Schlüssel | 2.100 (4) | 556 (4) | 1.542 (4) | 2.100 (4) | 1.313 (4) | 1.160 / 246 / 0,290 |
| Waage | 2.100 (4) | 182 (0) | 763 (4) | 2.100 (4) | 1.203 (4) | 1.178 / 245 / 0,247 |
| Moor | 2.100 (4) | 2.100 (4) | 2.100 (4) | 2.100 (4) | 2.100 (4) | 1.310 / 258 / 0,221 |
| Uhr | 2.100 (4) | 667 (4) | 1.925 (4) | 2.100 (4) | 1.500 (4) | 1.160 / 284 / 0,290 |

### K6 · Starling am Thron · Seq 2

29.120 Gegner-LP, Rundengrenze 2.912. Mit fünf offensiven Artefakten und Zepter erreichen alle zehn Pfade in O und OG jeweils 2.912 Schaden/Runde und vier Siege von vier.

| Pfad | W | G | GA | WG | A | WG · LP / Nerven / erlittener Anteil |
|---|---:|---:|---:|---:|---:|---:|
| Laterne | 2.912 (4) | 1.172 (1) | 1.361 (4) | 2.912 (4) | 2.647 (4) | 1.242 / 326 / 0,146 |
| Faden | 2.912 (4) | 1.260 (2) | 1.737 (4) | 2.912 (4) | 2.780 (4) | 1.197 / 361 / 0,132 |
| Maske | 2.912 (4) | 853 (0) | 872 (0) | 2.912 (4) | 2.240 (4) | 1.220 / 318 / 0,203 |
| Echo | 2.912 (4) | 2.912 (4) | 2.912 (4) | 2.912 (4) | 2.912 (4) | 1.197 / 397 / 0,163 |
| Kessel | 2.912 (4) | 813 (0) | 850 (0) | 2.912 (4) | 2.647 (4) | 1.263 / 306 / 0,203 |
| Eisen | 2.912 (4) | 713 (0) | 914 (3) | 2.912 (4) | 2.293 (4) | 1.331 / 265 / 0,147 |
| Schlüssel | 2.912 (4) | 761 (0) | 1.892 (3) | 2.912 (4) | 2.427 (4) | 1.220 / 306 / 0,203 |
| Waage | 2.912 (4) | 690 (0) | 1.196 (4) | 2.912 (4) | 2.846 (4) | 1.243 / 313 / 0,138 |
| Moor | 2.912 (4) | 913 (4) | 1.050 (4) | 2.912 (4) | 2.450 (4) | 1.380 / 318 / 0,154 |
| Uhr | 2.912 (4) | 1.281 (0) | 2.912 (4) | 2.912 (4) | 2.912 (4) | 1.226 / 354 / 0,203 |

### K6 · Starling mit Fahrschein · Seq 2

14.560 Gegner-LP, Rundengrenze 1.456. Mit fünf offensiven Artefakten und Zepter erreichen alle zehn Pfade in O und OG jeweils 1.456 Schaden/Runde und vier Siege von vier.

| Pfad | W | G | GA | WG | A | WG · LP / Nerven / erlittener Anteil |
|---|---:|---:|---:|---:|---:|---:|
| Laterne | 1.456 (4) | 699 (1) | 1.335 (4) | 1.456 (4) | 1.456 (4) | 1.242 / 326 / 0,146 |
| Faden | 1.456 (4) | 611 (0) | 1.101 (4) | 1.456 (4) | 1.456 (4) | 1.197 / 361 / 0,132 |
| Maske | 1.456 (4) | 437 (0) | 515 (0) | 1.456 (4) | 1.423 (4) | 1.220 / 318 / 0,203 |
| Echo | 1.456 (4) | 1.390 (4) | 1.456 (4) | 1.456 (4) | 1.456 (4) | 1.197 / 397 / 0,163 |
| Kessel | 1.456 (4) | 494 (0) | 601 (1) | 1.456 (4) | 1.423 (4) | 1.263 / 306 / 0,203 |
| Eisen | 1.456 (4) | 452 (0) | 788 (4) | 1.456 (4) | 1.324 (4) | 1.331 / 265 / 0,147 |
| Schlüssel | 1.456 (4) | 957 (3) | 974 (3) | 1.456 (4) | 1.456 (4) | 1.220 / 306 / 0,203 |
| Waage | 1.456 (4) | 531 (0) | 937 (4) | 1.456 (4) | 1.456 (4) | 1.243 / 313 / 0,138 |
| Moor | 1.456 (4) | 525 (4) | 712 (4) | 1.456 (4) | 1.324 (4) | 1.380 / 318 / 0,154 |
| Uhr | 1.456 (4) | 1.456 (4) | 1.456 (4) | 1.456 (4) | 1.456 (2) | 1.226 / 354 / 0,203 |

### K7 · Ismay, Engel · Seq 2

30.940 Gegner-LP, Rundengrenze 3.094. Mit fünf offensiven Artefakten und Zepter erreichen alle zehn Pfade in O und OG jeweils 3.094 Schaden/Runde und vier Siege von vier.

| Pfad | W | G | GA | WG | A | WG · LP / Nerven / erlittener Anteil |
|---|---:|---:|---:|---:|---:|---:|
| Laterne | 3.094 (4) | 1.067 (0) | 1.022 (3) | 3.094 (4) | 2.813 (4) | 1.242 / 326 / 0,146 |
| Faden | 3.094 (4) | 1.250 (2) | 2.271 (4) | 3.094 (4) | 2.813 (4) | 1.197 / 361 / 0,132 |
| Maske | 3.094 (4) | 822 (0) | 1.225 (3) | 3.094 (4) | 2.529 (4) | 1.220 / 318 / 0,203 |
| Echo | 3.094 (4) | 1.322 (4) | 3.094 (4) | 3.094 (4) | 3.094 (4) | 1.197 / 397 / 0,163 |
| Kessel | 3.094 (4) | 576 (0) | 905 (0) | 3.094 (4) | 2.637 (4) | 1.263 / 306 / 0,203 |
| Eisen | 3.024 (4) | 769 (0) | 1.090 (4) | 3.094 (4) | 2.338 (4) | 1.331 / 265 / 0,147 |
| Schlüssel | 3.094 (4) | 817 (0) | 1.914 (3) | 3.094 (4) | 2.387 (4) | 1.220 / 306 / 0,203 |
| Waage | 3.094 (4) | 336 (0) | 1.310 (4) | 3.094 (4) | 2.754 (4) | 1.243 / 313 / 0,138 |
| Moor | 3.094 (4) | 834 (4) | 1.001 (4) | 3.094 (4) | 2.646 (4) | 1.380 / 318 / 0,154 |
| Uhr | 3.094 (4) | 1.332 (0) | 3.094 (4) | 3.094 (4) | 2.637 (2) | 1.226 / 354 / 0,203 |

### K7 · Ismay, vollendeter Engel · Seq 1

30.940 Gegner-LP, Rundengrenze 3.094. Mit fünf offensiven Artefakten und Zepter erreichen alle zehn Pfade in O und OG jeweils 3.094 Schaden/Runde und vier Siege von vier.

| Pfad | W | G | GA | WG | A | WG · LP / Nerven / erlittener Anteil |
|---|---:|---:|---:|---:|---:|---:|
| Laterne | 3.094 (4) | 1.316 (2) | 1.335 (4) | 3.094 (4) | 2.883 (4) | 1.278 / 359 / 0,124 |
| Faden | 3.094 (4) | 1.799 (4) | 2.001 (4) | 3.094 (4) | 2.813 (4) | 1.230 / 397 / 0,112 |
| Maske | 3.094 (4) | 1.200 (2) | 1.909 (4) | 3.094 (4) | 2.578 (4) | 1.256 / 351 / 0,173 |
| Echo | 3.094 (4) | 3.094 (4) | 3.094 (4) | 3.094 (4) | 3.094 (4) | 1.230 / 436 / 0,138 |
| Kessel | 3.094 (4) | 809 (0) | 757 (0) | 3.094 (4) | 2.965 (4) | 1.296 / 336 / 0,173 |
| Eisen | 3.094 (4) | 562 (0) | 856 (3) | 3.094 (4) | 2.380 (4) | 1.370 / 297 / 0,125 |
| Schlüssel | 3.094 (4) | 699 (0) | 2.011 (3) | 3.094 (4) | 2.696 (4) | 1.256 / 336 / 0,173 |
| Waage | 3.094 (4) | 569 (0) | 753 (1) | 3.094 (4) | 3.094 (4) | 1.282 / 343 / 0,117 |
| Moor | 3.094 (4) | 958 (4) | 1.365 (4) | 3.094 (4) | 2.662 (4) | 1.422 / 348 / 0,131 |
| Uhr | 3.094 (4) | 943 (0) | 1.067 (1) | 3.094 (4) | 2.221 (3) | 1.256 / 398 / 0,173 |

**Entscheidung je nach Pfad und Ziel.** Gegen Wetherby schafft die Laterne mit freien Händen 1.517 Schaden/Runde, die Waage 132. Auf Seq 2 erreicht Echo schon mit freien Händen bei Starling 2.912, bei Ismay 1.322. Echo hat mit „Fremde Kehle“ einen günstigen Weg zum Limit. Die Fertigkeit kostet drei Konzentration und trifft zweimal mit 18 heiligem Grundschaden, in Gestalt zweimal mit 126. Beide Treffer zählen gegen Okkultes doppelt. Verteidigung und Angriffsfolge beeinflussen zusätzlich die Zahl der überlebten Runden (`src/data/packs/sequenzen/faehigkeiten2.json:873`, `src/data/halbgottFertigkeiten.js:26`, `src/core/Combat.js:179`). An Ismay steigt Eisen auf Seq 2 beim Wechsel W → WG von 3.024 auf 3.094. Die übrigen neun Pfade erreichen dort das Limit schon mit W. Mit dem günstigeren Richterstab gegen Wetherby steigt Eisen beim Umschalten von 913 auf 1.269 und Waage von 677 auf 891 Schaden/Runde, jeweils mit vier Siegen von vier in beiden Formen (`node tools/balance/hw_gestalt.mjs --alltagsvergleich`). Mit dem Richterstab steigt der Rundenschaden beim Umschalten in 51 von 60 Pfad-Ziel-Kombinationen, in sieben bleibt er gleich. Die beiden Rückgänge sind Laterne am normalen Thron (2.713 → 2.647) und Kessel am Fahrschein-Thron (1.437 → 1.423). Bei Starling gewinnen mit G elf von vierzig Läufen, mit GA dreißig und mit WG vierzig. Damit lohnt sich die Waffe für eine verwandelte Figur auch ohne Wechsel an der Leiste. Beim vollen Set haben Kombinieren und Verwandeln oft vor allem einen **defensiven** Ertrag. Der Multiplikator von 0,80 wirkt weiter, sobald der nächste Treffer eintrifft. Quellen: Bosszeilen oben, `tools/balance/hw_gestalt.mjs:157`, `src/core/Combat.js:176`, `src/core/CombatFertigkeit.js:103`, `src/core/Pathways.js:225`.

### Kämpfe auf dem Weg zum Finale

Gleicher Richterstab-Build, einmal als Mensch (A0), einmal in Gestalt (A). Gemessen ist der beste sofortige Schaden einer zu Kampfbeginn bezahlbaren Einzelaktion bei durchweg gutem Takt. Die Werte sind Mediane der zehn Pfade. Vorhandene Begleiter nehmen am Kampf teil, ihr LP-Verlust wird nicht zum Hauptziel addiert. Das Register wird als eigener Kampf nach der Pegelherrin gemessen. Nebenwirkungen und längere Kämpfe können andere Fertigkeiten begünstigen. Quellen für sämtliche Zellen: `tools/balance/hw_gestalt.mjs:242`, `tools/balance/hw_gestalt.mjs:263`, `src/core/Combat.js:257`, `src/data/calderwickStory.js:68`, `src/data/zweiterAufstieg.js:187`, `src/data/zweiterAufstieg.js:216`, `src/data/varrowmouth.js:187`, `src/data/varrowmouth.js:216`, `src/data/packs/k6_akte/dialogues.json:2598`.

| Gegner | Seq | LP / Rundengrenze | Mensch | Gestalt | Pfade mit höherem Eröffnungsschaden |
|---|---:|---:|---:|---:|---:|
| K4 · Erntehelfer (Elite) | 4 | 5.880 / 1.764 | 694,5 | 1.078,5 | 10 / 10 |
| K6 · zweiter Schaffner | 3 | 8.400 / 1.512 | 1.001 | 1.512 | 9 / 10 |
| K6 · Engel des Grats | 2 | 23.660 / 2.839 | 2.386,5 | 2.839 | 7 / 10 |
| K6 · Engel der Schwelle | 2 | 27.300 / 3.276 | 2.386,5 | 3.276 | 9 / 10 |
| K6 · Engel des Thrones | 2 | 30.940 / 3.713 | 2.386,5 | 3.712,5 | 9 / 10 |
| K7 · Wrackmutter | 2 | 24.570 / 3.440 | 2.074 | 3.318,5 | 10 / 10 |
| K7 · Leuchtfeuerwächter | 2 | 30.030 / 3.904 | 2.074 | 3.318,5 | 10 / 10 |
| K7 · Pegelherrin | 2 | 32.760 / 3.931 | 2.073 | 3.318 | 10 / 10 |
| K7 · lebendes Register | 2 | 30.940 / 3.094 | 2.073 | 3.094 | 9 / 10 |

## Kalibrierung an Sebs Richtwert

**Seq 5, Schlüssel + Eisen, rund 1.600 Schaden je gemeinsamer Runde.** Der vorhandene Dunscar-Test vergleicht Gegnerleben / 1.600 mit einer Mindestrundenzahl. Die folgende Messung spielt die Züge aus. Der Hüter in der Schlackengrube hat keinen Rundendeckel. Seine Koop-LP ändern sich mit dem Verhältnis der beiden Figurenstärken. Wetherby hat einen festen Koop-LP-Faktor von 2,2. Der Einstiegsschaden zeigt, wie sehr eine volle Konzentrationsleiste und das Ergebnis eines ganzen Kampfes auseinanderliegen können. Quellen für sämtliche Werte: `tests/dunscar_anschlag.test.js:101`, `src/core/kampfWerte.js:325`, `src/core/Combat.js:82`, `src/core/CombatGruppe.js:29`, `src/data/calderwickStory.js:51`, `tools/balance/hw_gestalt.mjs:138`, `tools/balance/hw_gestalt.mjs:170`.

| Ziel und Ausrüstung | Gegner-LP | Erste Runde | Schaden/Runde | Abweichung von 1.600 | Siege / 4 |
|---|---:|---:|---:|---:|---:|
| Hüter · nur Waffen | 21.867 | 790 | 424 | −73,5 % | 0 |
| Hüter · ausgerüstet | 16.320 | 1.638 | 750 | −53,1 % | 0 |
| Hüter · ausgerüstet und vorbereitet | 16.320 | 1.659 | 773 | −51,7 % | 0 |
| Hüter · zusätzliche Artefakte | 21.604 | 1.866 | 746 | −53,4 % | 0 |
| Wetherby · ausgerüstet | 21.560 | 1.720 | 801 | −49,9 % | 0 |
| Wetherby · zusätzliche Artefakte | 21.560 | 1.948 | 804 | −49,8 % | 0 |
| Hüter · offensiv · geübter Takt | 16.320 | 3.201 | 2.331 | +45,7 % | 4 |
| Hüter · offensiv · perfekter Takt | 16.320 | 3.861 | 3.264 | +104,0 % | 4 |

Das ausgerüstete Duo führt Schichtglocke und Ofenhammer, verteilt die Dunscar-Kleidung und trägt ein Lohnherz. „Vorbereitet“ nutzt außerdem Eisens Waffenpflege und Wachstand. Das offensive Duo nimmt zwei verschiedene Waffen und verschiedene Artefakte aus K1–K3 mit, darunter Ofenkette, Lohnherz und Siebenkrone. Es benutzt dieselbe Abwehr bei beiden Trefferqualitäten. Als Gegenprobe liefert ein separater Zehn-Runden-Test der vorhandenen HU-Simulation mit ihrem vorbereiteten Duo **1.207** gegen ein Einzelziel und **1.563** gegen drei Ziele (−24,6 % bzw. −2,3 %). Bei perfekten Angriffen sind es 1.523 bzw. 2.089 (−4,8 % bzw. +30,6 %). Die Zielzahl, das Zeitfenster und die Ausrüstung erklären einen großen Teil der Spannweite. Für spätere Bosse verwende ich die tatsächlich gemessenen Werte. Quellen: `tools/balance/hw_gestalt.mjs:170`, `src/data/packs/sequenzen/faehigkeiten2.json:1240`, `src/data/packs/sequenzen/faehigkeiten2.json:1266`, `tools/balance/hu-lauf.mjs:51`, `tools/balance/hu-kampf.mjs:127`.

## Waffenwert, Händler und Artefakte

**Waffenfreie Fertigkeiten.** Beim Aufbau werden auf Seq 4 bis 1 die Felder `skill`, `skill2` und `skill3` geprüft. Ein Waffentreffer wird in Gestalt zu rund(Waffenmultiplikator × 50) Grundschaden. Ein vorher fester Treffer erhält den Faktor 7, der Brandbetrag den Faktor 6 bei gleicher Dauer. Der Trefferzweig mit `flat` liest den Waffenangriff und den Okkultfaktor der Waffe nicht. Persönliche Schadens- und Okkultboni, Wetter und Trefferqualität zählen weiter. Außerhalb der Gestalt wachsen auch hohe feste Angriffe der meisten Pfade mit der Waffe über max(Grundwert, gerundet(Gestaltgrundwert × Waffenangriff / 50)). Die heilige Laterne ist von diesem Ausgleich ausgenommen. Einfache Angriffe und ältere multiplikative Waffenfertigkeiten profitieren in beiden Formen vom Waffenwechsel. Quellen: `src/data/halbgottFertigkeiten.js:10`, `src/data/halbgottFertigkeiten.js:26`, `src/data/halbgottFertigkeiten.js:98`, `src/data/halbgottFertigkeiten.js:103`, `src/core/Pathways.js:538`, `src/core/Combat.js:176`, `src/core/CombatFertigkeit.js:103`, `tests/spaet_balance.test.js:19`.

**Warum multipliziert sich das?** Der Faktor 2,1 stammt vom Halbgott-Durchbruch. `SEQ4_ART` regelt die Artefaktlast. Reife, Gestalt und Durchbruch ergeben 2,1 × 1,1 × 1,3 = **3,003** vor weiteren Passiven. Splitter der Krone und Sturzherz ergeben zusammen ×2,55. Mit Glutsiegel kommt diese Teilrechnung bereits auf ×8,8063. Der vollständige Eisen-Schadensfaktor im offensiven Fünferprofil steigt beim Umschalten auf Seq 4 von 55,56 auf 72,22, auf Seq 3 von 66,67 auf 86,67, auf Seq 2 von 106,67 auf 138,67 und auf Seq 1 von 133,33 auf 173,34. Die Faktoren wirken auch vor der Verwandlung. Der zusätzliche Faktor für **die Gestalt selbst** bleibt ×1,30. Quellen: `src/core/Pathways.js:104`, `src/core/Pathways.js:225`, `src/core/Pathways.js:437`, `src/core/Artifacts.js:22`, `src/data/calderwickZirkel.js:55`, `src/data/calderwickZirkel.js:62`, `src/data/calderwickZirkel.js:72`, `tools/balance/hw-ausruestung.mjs:79`.

**Was tatsächlich erreichbar ist.** Das verbrannte Zepter hat im geladenen Katalog den höchsten Grundangriff (68) und mit ×1,8 den stärksten Waffengrundwert gegen Okkultes (122,4). Wer Seq 4 schon in Dunscar erreicht, kann an dieser Stelle etwa die glühende Schichtglocke mit 36 Angriff und ×1,6 gegen Okkultes führen. Das Zepter ist ab Calderwick ein seltenes Bleisatz-Los nach Aufnahme über Lene und einen Bürgen. 75.000 Schilling sind der **Loswert**. Das Feld 0,08 ist eine Vorauswahl im Angebotspool. Im untersuchten Fenster von 500 planmäßigen Bleisatz-Treffen kamen 22 Zepter beim Bleisetzer vor. Zwei Käufe desselben Spielstands kosteten 112.500 und 82.500 Schilling, je nach Gegengebot. Ein zweites Zepter ist damit für den Koop grundsätzlich beschaffbar. Für das Sturzherz ergaben sich 16 Lose in 500 Pfandrunden. Die beobachteten Häufigkeiten gehören zu den geprüften Marktzyklen. Quellen: `src/data/dunscarZirkel.js:94`, `src/data/dunscarZirkel.js:347`, `src/data/calderwickZirkel.js:34`, `src/data/calderwickZirkel.js:126`, `src/data/calderwickZirkel.js:153`, `src/data/calderwickZirkel.js:180`, `src/core/Auction.js:107`, `src/core/Auction.js:225`, `src/core/Auction.js:265`, `tools/balance/hw-ausruestung.mjs:19`, `tools/balance/hw-ausruestung.mjs:90`.

Als bezahlbare Alternative kosten Setzhaken und Setzerkappe regulär **12.000 + 7.000 Schilling** vor persönlichen Preisfaktoren. Die ersten drei Calderwicker Kopfgelder bringen zusammen 19.500. Der erste Durchschlag kann dort als Beute hinzukommen. Das Fünferprofil setzt dagegen früher erworbene Zirkelstücke, mehrere seltene Lose und ausreichend Geld voraus. Es trägt Splitter der Krone, Sturzherz, Siebenkrone, Durchschlag und Lohnherz sowie Direktorenmantel, Stellwerkkrone und Glutsiegel. Bei Moor besetzt das persönliche Relikt den Platz des Lohnherzens. Für eine Spezialisierung gegen Okkultes kann der in Kettlegate ausgeliehene Spiegel ohne Rahmen das Lohnherz ersetzen. Quellen: `src/data/pathways.json:2072`, `src/core/Artifacts.js:190`, `src/data/dunscarZirkel.js:68`, `src/data/dunscarZirkel.js:100`, `src/data/dunscarZirkel.js:106`, `src/data/preisAbgleich.js:66`, `src/data/preisAbgleich.js:83`, `src/data/preisAbgleich.js:97`, `src/data/calderwickStory.js:81`, `src/data/calderwickStory.js:200`, `src/data/calderwickBeute.js:32`, `src/data/dunscarZirkel.js:150`, `src/data/dunscarZirkel.js:187`, `tools/balance/hw-ausruestung.mjs:27`, `tools/balance/hw-ausruestung.mjs:40`.

**Was der Kauf im Kampf bringt.** Je Paar gilt Mensch / Gestalt bei einem perfekten gewöhnlichen Eisen-Angriff. „Roh“ ist der Treffer nach persönlichen Boni, vor Narbe, Panzer und Rundenlimit. „Am Ziel“ sind abziehbare LP. Das Ladenprofil trägt den gefundenen Durchschlag in beiden Formen. Zahlenquellen: `tools/balance/hw-ausruestung.mjs:40`, `tools/balance/hw-ausruestung.mjs:45`, `tools/balance/hw-ausruestung.mjs:78`, `src/core/Combat.js:248`, `src/core/CombatFertigkeit.js:103`.

| Ziel | Seq | Ladenpaar am Ziel | Zepter + fünf Artefakte roh | Zepter + fünf Artefakte am Ziel |
|---|---:|---:|---:|---:|
| Wetherby | 4 | 297 / 388 | 12.168 / 15.819 | 1.960 / 1.960 |
| Sammler | 3 | 357 / 466 | 14.602 / 18.982 | 2.100 / 2.100 |
| Starling | 2 | 661 / 862 | 23.363 / 30.372 | 2.912 / 2.912 |
| Starling mit Fahrschein | 2 | 661 / 862 | 23.363 / 30.372 | 1.456 / 1.456 |
| Pegelknecht | 2 | 575 / 750 | 23.363 / 30.372 | 12.012 / 12.012 |
| Ismay | 2 | 572 / 747 | 23.363 / 30.372 | 3.094 / 3.094 |
| Ismay | 1 | 718 / 937 | 29.204 / 37.965 | 3.094 / 3.094 |

Beim Pegelknecht greift weder die Aura noch ein Rundendeckel. Der erste perfekte Waffentreffer leert mit dem Fünferprofil seine 12.012 LP in beiden Formen. Der strikt okkulte Stapel mit Revierspiegel erhöht den Rohwert beispielsweise gegen Wetherby nochmals auf 12.588 / 16.364 und gegen Ismay auf Seq 1 auf 30.211 / 39.274. Die abziehbaren LP bleiben an beiden Bossen gleich. Damit ist der hohe Stapel messbar, und selbst ein höherer Waffenbonus könnte den gezeigten Feldkampf im Spitzenprofil nicht auf weniger als einen Treffer verkürzen. Ein Gestalt-Nerf würde auch dem günstig ausgerüsteten Spieler Schutz und Schaden gegen die nächsten Bosse nehmen. **Balanceurteil · Sicherheit hoch für diese Profile, mittel für die Übertragbarkeit.** Die Daten tragen keinen pauschalen Eingriff. Die konkreten Verbesserungsvorschläge stehen bei den Befunden. Quellen: `src/data/varrowmouth.js:157`, `src/core/CombatGruppe.js:29`, `src/core/Pathways.js:1313`, `tools/balance/hw-ausruestung.mjs:43`, `tools/balance/hw-ausruestung.mjs:72`.

**Vorschlag für die Ausrüstungsanzeige · Sicherheit mittel.** Beim Vergleich zweier gespeicherter Sets zusätzlich zum Waffenangriff den eingehenden Schadensfaktor und den Grundwert einer ausgewählten Gestaltfertigkeit zeigen. So wird vor einem teuren Gebot sichtbar, wofür man bezahlt. Bei Wetherby kostet der Wechsel der Nietenfaust 968 Schaden pro perfektem Einsatz, während das Ladenpaar vom Gestaltbonus beim Grundangriff profitiert. Beim Sammler, am Thron und gegen Ismay bleiben die vorhandenen Rundengrenzen erhalten. Die Anzeige macht den Nutzen defensiver Ausrüstung auch dann vergleichbar, wenn beide Offensivsets den Deckel erreichen. Quellen: `src/core/Gear.js:113`, `src/core/Pathways.js:437`, `src/core/Combat.js:257`, `tools/balance/hw_gestalt.mjs:211`, `tools/balance/hw-ausruestung.mjs:78`. **Im PR behoben: nein.**

## Reproduktion

```sh
npm ci
npm test
node tools/balance/hw_gestalt.mjs
node tools/balance/hw_gestalt.mjs --alltagsvergleich
node tools/balance/hw_gestalt.mjs --vorbosse
node tools/balance/hw_gestalt.mjs --kalibrierung
node tools/balance/hw_gestalt.mjs --einzel
node tools/balance/hw-welt.mjs
node tools/balance/hw-ausruestung.mjs
node tools/balance/hu-lauf.mjs kalibrierung
```

Der Referenzlauf mit `npm ci` und `npm test` auf dem Messstand ergab 2.161 bestandene Tests, null Fehler und einen automatisch übersprungenen Chromium-DOM-Test. Der separate Routencheck startet mit `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --koop`. Für die oben genannten Schadenstabellen werden die Zustände zum jeweiligen Kapitel direkt aufgebaut. Der Durchspielbot begrenzt seine Aufstiege nach Kapiteln und hat eigene Kampf- und Wiederholungsregeln (`tools/durchspiel/gesamt.mjs:43`, `tools/durchspiel/bot.mjs:167`, `tools/durchspiel/bot.mjs:387`).

## Geprüft, kein Fehler

- **Kein BLOCKER im geprüften Umfang.** Alle vier Stufen sind auf allen zehn Pfaden modelliert. Auf Seq 4 unterscheidet der Code vor/nach 50 % Verdauung, ab Seq 3 bleibt die Reife beim frischen Trank erhalten. Die aktiven Kampfboni sind pfadübergreifend gleich. Quellen: `src/core/Pathways.js:225`, `src/core/Pathways.js:232`, `src/data/sequenzen.js:19`.
- **Gestaltbilder und Glühen.** Die Stufen wählen jeweils ihr Karten-, Kampf- und Zugbild mit Rückfallstufen. Die geladene Ankertabelle ist leer. Der Renderer prüft den Eintrag beim Zeichnen des Glühens. Ein anderes Blatt verändert keine Kampfpassive. Quellen: `src/core/Pathways.js:201`, `src/data/gestaltAnker.js:6`, `src/world/CombatSceneBuehne.js:289`, `tests/gestalt_stufen.test.js:6`, `tests/gestalt_stufen.test.js:25`.
- **Artefaktlast.** Unterschiedliche getragene IDs wirken zusammen, mehrere Kopien derselben ID liefern einmal ihre Eigenschaften. Bis fünf trägt der Halbgott die reguläre Artefakt-Unruhelast frei. Beim sechsten gehen 0,1/s Streit und die Hälfte der Unruheflüche in den Rohwert ein. Der gewöhnliche Unruhefaktor halbiert den Anstieg ab Seq 5 auf Normal beim Weiterreichen an den Spielstand. Ab dem siebten kommt Überlast dazu. Andere Flüche und Groll können auch darunter wirken. Es gibt deshalb kein allgemeines Maximum des Rohschadens bei fünf Stücken. Quellen: `src/core/Artifacts.js:22`, `src/core/Artifacts.js:97`, `src/core/Artifacts.js:106`, `src/core/Artifacts.js:142`, `src/core/Pathways.js:693`, `src/core/Pathways.js:739`.
- **Moorrelikt.** Der Kern gibt ×1,25 Schaden und ×0,80 erlittenen Schaden und heilt im Kampf den Träger je Runde um 6 % seines Lebens, den Partner um 3 %. Geerbte Multiplikatoren wachsen über 1 + (Wert − 1) × 1,5, Mooreigenschaften mit Faktor 3. Die konkrete Ziehung hängt von Opfern und Siegzähler ab. Quellen: `src/core/Artifacts.js:29`, `src/core/Artifacts.js:56`, `src/core/Seq4.js:781`, `src/core/CombatRunde.js:108`.
- **Ausrüstungssets.** „Kampf“ und „Tragen“ speichern eine Waffe und drei Kleidungsplätze. Beim Wechsel wirken die getragenen Eigenschaften. Das Speichern multipliziert keinen Wert ein weiteres Mal. Quellen: `src/core/Gear.js:18`, `src/core/Gear.js:82`, `src/core/Gear.js:113`, `src/core/Gear.js:136`.

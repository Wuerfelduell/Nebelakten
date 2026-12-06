# HX_balance_heil_schild · Heilung und Schilde aller zehn Pfade

**Urteil: 7/10.** Moor und Eisen können mit passender Ausrüstung einzelne Gegner unbegrenzt halten. Dieselben Verteidigungsfolgen brechen bei späteren Bossen zusammen. Der größte Eingriff in die Heilökonomie kommt aus dem Inventar: Ein einziges Kalkherz füllt durch Weiterreichen beide Lebensleisten zwischen Gefechten vollständig auf. Im Kampf hängen Schilddeckel und Verdauung teilweise davon ab, wer auf Platz zwei sitzt. Fundstellen und Gegenproben folgen unten.

Gemessen auf `de83c85c6cea3d8c8edfcfb4cf51a6ac4317d6dd`, gegen den öffentlichen `main` `da9138518faa45875cbf6d3e47c5ce685cbb655d` abgeglichen. Der spätere Stand änderte die Schleife der Bossinszenierung und deren Test. Der Verlauf seit dem 03.12. enthält die geprüften Rechenkerne seit `9109b6c4`. Die neueren Änderungen an der Inszenierung und den Bestiariumsbildern verändern den Eintritt in die Treffer- und Heilrechnung nicht. Der Bericht verwendet die zusammengebauten Inhalte, darunter die späteren Überschreibungen für Handel, Gegner und Heilmittel. Belege in `src/data/buildContent.js:194`, `src/data/buildContent.js:204`, `src/core/CombatFertigkeit.js:335`, `src/world/CombatSceneAblauf.js:193`.

## Befunde nach Schwere

Kein BLOCKER im geprüften Ablauf.

### STARK · Dasselbe Artefakt heilt beide Figuren beliebig oft zwischen Kämpfen

**Fundstelle und Beleg.** Das Kalkherz aus Dunscar gibt 80 Höchst-LP. Beim Entfernen sinkt der Höchstwert und begrenzt die aktuellen LP. Beim erneuten Aufnehmen schenkt `updateMaxHp` die gesamte positive Differenz. Einlagern und Abholen ruft genau dieses Paar auf. Noch einfacher geht es zu zweit über „Weitergeben“ im Notizbuch. Im Versuch starteten beide Eisen-Figuren auf Seq 4 bei 1 LP. Nach einmaligem Hin- und Zurückgeben standen beide bei 81, nach fünf Durchgängen bei **354/354 und 274/274 LP**. Das Herz lag wieder beim ersten Spieler, beide hatten weiterhin 0 Unruhe. Auch das Abholen aus dem Schrank allein gab bei den ersten beiden Durchgängen jeweils 80 LP. Quellen: `src/data/dunscarZirkel.js:38`, `src/data/dunscarZirkel.js:149`, `src/ui/UiHandel.js:504`, `src/ui/UiNotizbuch.js:158`, `src/core/Party.js:173`, `src/core/GameState.js:757`, `src/core/GameState.js:859`, `src/core/Artifacts.js:154`, `src/core/Pathways.js:836`, `tools/balance/HX_artefakt.mjs:26`.

**Vorschlag · Sicherheit hoch.** Bei Inventarwechseln die aktuellen LP wie beim Kleidungswechsel auf das neue Maximum begrenzen. Den Lebenszuwachs beim Trinken einer neuen Sequenz gesondert erhalten. Gegen Wetherby und den Sammler ändern sich dadurch weder Treffer noch Höchst-LP. Wer verletzt ankommt, muss die Lücke vor dem nächsten Gefecht wieder durch Rast, Heilmittel oder eine Weltfähigkeit schließen. `src/core/Gear.js:47`, `src/core/Pathways.js:813`. **Im PR behoben: nein.**

### STARK · Der Koop-Sitz entscheidet über den Schilddeckel des Partners

**Fundstelle und Beleg.** Moor (118 Höchst-LP) wirkt Uferhalt auf Eisen (66 Höchst-LP, 49 vorhandene Schildpunkte). Moor auf P1 baut den Zielvorrat auf **50** aus, derselbe Wirker auf P2 auf **58**. Die Einzelgabe beträgt 9. Der reguläre Stapeldeckel des Ziels liegt bei gerundet 0,75 × 66 = 50. Innerhalb des bereits eingetauschten P2-Kontexts liest `withPlayer(1)` die Werte von P2. Beim einzelnen Torfschlag heilt derselbe Sitztausch dagegen in beiden Richtungen um 14 LP. Quellen: `src/core/CombatFertigkeit.js:138`, `src/core/CombatFertigkeit.js:143`, `src/core/CombatFertigkeit.js:360`, `src/core/Party.js:136`, `tools/balance/HX_koop.md:19`.

**Vorschlag · Sicherheit hoch.** Die Höchst-LP des Schildempfängers über das vorhandene `asPlayer` lesen. Beim getesteten Paar entfielen maximal 8 zusätzliche Schildpunkte vor dem nächsten Treffer. Bei vertauschten Größenverhältnissen bekäme der größere Partner wieder den vorgesehenen Vorrat. Das betrifft den nächsten Treffer der Namenlosen genauso wie eine spätere Mehrfachreihe am Leuchtfeuer. `src/core/CombatGruppe.js:249`, `src/core/CombatGegner.js:345`. **Im PR behoben: nein.**

### STARK · Schildverdauung landet beim falschen Spieler oder beim früheren Wirker

**Fundstelle und Beleg.** Beim vollständigen Abfang auf P2-Eisen bekam P1-Moor **0** Verdauung. Beim umgekehrten Sitz erhielt P2-Moor **0,05 Prozentpunkte**. Sind beide Moor, kann P2 den Zuschlag erhalten, während der Kampfzähler für P1 verbraucht wird. Ein zweiter Fehler bleibt nach dem Verbrauch bestehen: Wirkte P2-Moor den ersten Schild und P1-Eisen danach seine eigene Eisenhaut, gab deren Abfang nochmals 0,05 an P2-Moor. Es wirken zwei Ursachen zusammen: der Spielerbezug während der Trefferverarbeitung und die am leeren Schild erhaltene Herkunft. Quellen: `src/core/CombatGegner.js:298`, `src/core/CombatGegner.js:345`, `src/core/CombatFertigkeit.js:168`, `src/core/CombatFertigkeit.js:174`, `src/core/CombatFertigkeit.js:353`, `src/core/Party.js:137`, `tools/balance/HX_koop.mjs:86`, `tools/balance/HX_koop.mjs:108`.

**Vorschlag · Sicherheit hoch für die beiden eindeutigen Fälle.** Den Wirker bei Prüfung und Gutschrift im selben Spielerkontext führen. Verbrauchte Herkunft entfernen, den ersten Beitrag zu einem leeren Schild neu zuordnen. Für einen Restvorrat mehrerer Wirker braucht es eine bewusste Zuordnungsregel. Das persönliche Budget von sechs Abfangereignissen pro Kampf kann dann in Wexmoor und Dunscar der richtige Spieler nutzen. Die Wucht der nächsten Gegner und die Verdauungsrate je berechtigtem Ereignis bleiben dabei gleich. `src/core/Pathways.js:317`. **Im PR behoben: nein.**

### STARK · Torfschicht macht gesperrte Heilung bei fast leerer Lebensleiste zu Schild

**Fundstelle und Beleg.** Die Fertigkeit beschreibt Schutz aus Heilung oberhalb des vollen Lebens. In der laufenden Moor-Prüfung von Seq 2 auf 1 bleiben bei **1/330 LP** alle 329 fehlenden LP offen. Torfschicht liefert trotzdem **52 Schild**. Mit aktivem Moorkern und Gestalt ergibt derselbe Einsatz bei **1/430 LP** sogar **60 Schild**. Der Grenzwächter sperrt die Heilung über den Ritualschritt. Die Schildrechnung zieht vom nominellen Heilwert die tatsächlich gebuchten 0 ab und deutet die ganze Differenz als Überschuss. Quellen: `src/data/packs/sequenzen/neue_pfade.json:674`, `src/data/seqHoch.js:225`, `src/core/SeqHoch.js:246`, `src/core/Seq4.js:341`, `src/core/GameState.js:896`, `src/core/CombatFertigkeit.js:335`, `src/core/CombatGruppe.js:257`, `tools/balance/HX_pfade.md:158`.

**Vorschlag · Sicherheit hoch.** Überheilung aus den vor dem Wirken fehlenden LP und dem zulässigen Heilbetrag ermitteln. Die Entscheidung, ob bei voller Leiste unter Heilsperre ein Schild erlaubt ist, getrennt festlegen. Der nachfolgende Engelswächter hat ebenfalls die Heilsperre und erhöht den eigenen Rundenzerfall von 3 auf 4 %. Beide Kämpfe zusammen prüfen, bevor die 52 bzw. 60 Punkte als Ausweichmöglichkeit entfallen. `src/data/seqHoch.js:225`, `src/core/CombatRunde.js:51`. **Im PR behoben: nein.**

### STARK · Lebensraub heilt aus Schaden über dem letzten Gegner-LP

**Fundstelle und Beleg.** Echo Seq 7 stand bei 1 LP. Miss Wren hatte 1 LP. Ein Seelenfaden mit Meister-Takt besiegte sie und erhöhte Echo auf **12 LP**. Der Angriff zog dem Ziel seinen letzten LP ab, lieferte aber den berechneten Schadenswert 11 zurück. Lebensraub multipliziert diesen Rückgabewert. Rüstung und gegnerischer Rundendeckel greifen bereits vor diesem Schritt. Quellen: `src/data/packs/sequenzen/faehigkeiten2.json:776`, `src/core/CombatGegner.js:53`, `src/core/CombatGegner.js:69`, `src/core/CombatGegner.js:85`, `src/core/CombatFertigkeit.js:271`, `src/core/CombatFertigkeit.js:352`, `tools/balance/HX_pfade.md:157`.

**Vorschlag · Sicherheit mittel.** Falls überzähliger Trefferschaden keine Heilquelle sein soll, je Ziel nur die tatsächlich abgezogenen LP an den Lebensraub weitergeben. Bei Wren wären das 1 statt 11. Am gesunden Hauptgegner ist die Rechnung identisch. Bei einer Gruppe wie der Pegelherrin mit Zollgeist sinkt die Heilung beim Ausschalten eines fast besiegten Begleiters. Vor einer Entscheidung gerade diesen Übergang mit Echo durchspielen. `src/data/varrowmouth.js:223`. **Im PR behoben: nein.**

### STARK · Beim Phasenwechsel verliert der Boss den Schadensaufschlag des Weltwandels

**Fundstelle und Beleg.** Ein Weltwandel gibt Gegnern dauerhaft 30 % mehr Leben und sieht 20 % mehr Grundschaden vor. Der Kampf multipliziert beim Aufbau nur die erste Angriffsliste. Bei halbem Leben ersetzt er sie durch die zweite Liste aus den ursprünglichen Daten. Beim isolierten Vergleich desselben Builds ohne und mit einem Weltwandel steigt Starlings erster Brennglas-Ring von **200 auf 240**, „Zwölf Namen“ bleibt bei **111 je Ring**. Bei Ismay steigt Gezeitenkrone von **168 auf 202**, Sturmflut bleibt bei **238 je Ring**. Die zweite Phase wurde bei 49 % LP oberhalb der Ragegrenze gemessen. Der Weltwandel erhöht die Gegner-LP weiterhin. Quellen: `src/data/seqHoch.js:59`, `src/core/SeqHoch.js:184`, `src/core/SeqHoch.js:197`, `src/core/CombatGruppe.js:16`, `src/core/CombatGegner.js:79`, `src/data/zweiterAufstieg.js:201`, `src/data/varrowmouthFinale.js:354`.

**Vorschlag · Sicherheit hoch für die gemessene Abweichung, mittel für die Anpassung.** Zuerst entscheiden, ob der Schadensaufschlag auch für Phasenangriffe gelten soll. Falls ja, beide Listen beim Kampfaufbau gleich behandeln und den Schildverbrauch an der vollständigen Sechserreihe von Starling sowie anschließend an Ismays zweiter Phase messen. Dabei steigen mehrere Treffer derselben Runde. Die Gegenprobe mit beiden Angriffen steht in `tools/balance/HX_gegner.md:93–99`. **Im PR behoben: nein.**

## Messungen

| Nachschlagen | Inhalt |
|---|---|
| [Fähigkeiten aller Pfade](../../tools/balance/HX_pfade.md) | Freischaltungen für alle 90 Pfad-/Sequenzkombinationen. Beträge, AP, Nerven, Wiederholungen im Zug, Welt-Abklingzeiten, Gestalt und Reife mit Quellen je Fertigkeit. |
| [Heilmittel, Artefakte und Ausrüstung](../../tools/balance/HX_mittel.md) | 46 heilende Verbrauchsgüter, Eisensud, defensive Ausrüstungswerte, Launen, Moorkern und Begleiter. |
| [Gegnerdruck und Deckung](../../tools/balance/HX_gegner.md) | Mittel und beobachtete Spitze nach Kapitel und Rang, Einzelgegner, Aufladeschläge, Deckungsanteile aller Pfade. |
| [Koop und Schadensdeckel](../../tools/balance/HX_koop.md) | Heilziel, Sitztausch, gestapelte Uferhalte, zwei Relikte, Dauerlauf und Wexmoor-Gegenproben mit identischem Build. |

Ein Schild mit Grundwert B wächst für alle Pfade mit `rund(B × max(1, Wirker-Höchst-LP / 80) × shield_mult)`. Der Zieldeckel beträgt grundsätzlich 75 % seiner Höchst-LP und erlaubt mindestens die Stärke einer einzelnen Gabe. Moorheilung nutzt `rund((B + 0,08 × Wirker-Höchst-LP) × Taktfaktor)`. Der Faktor ist bei Meister 1,30, bei Perfekt 1,15 und sonst 1. Andere direkte Heilfähigkeiten verwenden ihren festen Basiswert. Neue Sequenzen, Ausrüstung, Gestalt und Gewöhnung beeinflussen je nach Fähigkeit LP, Kosten oder den Schaden, von dem Lebensraub zehrt. Quellen: `src/core/kampfWerte.js:345`, `src/core/kampfWerte.js:356`, `src/core/CombatFertigkeit.js:131`, `src/core/CombatFertigkeit.js:143`, `src/core/Pathways.js:552`.

### Wie viel vom eingehenden Schaden bleibt gedeckt?

Zuerst der Druck ohne aktive Abwehr. Die Zahlen sind Rohschaden je ganzer Runde bei einer Eisen-Figur auf der Kapitelsequenz, vor persönlicher Schadensminderung. Pro Rang zählt jede untersuchte Begegnungs-ID gleich viel. Die Spitze ist das höchste beobachtete Rundentotal aus acht Seeds und bis zu zwölf Runden einschließlich Aufladung, Nachsetzen und Blutung. Als Einheit eignet sich die ganze Runde, weil zwischen zwei Ringen kein neuer Schild gewirkt werden kann. `tools/balance/HX_gegner.mjs:62`, `tools/balance/HX_gegner.mjs:256`, `src/core/CombatGegner.js:266`, `src/world/CombatSceneAblauf.js:482`.

| Kapitel | Seq | Elite Ø / Spitze | Boss oder Mittelboss Ø / Spitze | Quelle |
|---|---:|---:|---:|---|
| K1 Kettlegate | 7 | 23,4 / 108 | 26,5 / 100 | `tools/balance/HX_gegner.md:15–16` |
| K2 Wexmoor | 5 | 54,3 / 182 | 64,7 / 225 | `tools/balance/HX_gegner.md:17–18` |
| K3 Dunscar | 4 | 104,2 / 446 | 124,8 / 714 | `tools/balance/HX_gegner.md:19–20` |
| K4 Calderwick | 3 | 162,0 / 387 | 266,2 / 874 | `tools/balance/HX_gegner.md:21–22` |
| K5 Briarholt | 3 | 233,3 / 618 | 241,4 / 804 | `tools/balance/HX_gegner.md:23–24` |
| K6 Himmelsstadt | 2 | 257,3 / 480 | 515,5 / 1.470 | `tools/balance/HX_gegner.md:25–26` |
| K7 Varrowmouth | 2 | 382,4 / 1.044 | 634,7 / 1.656 | `tools/balance/HX_gegner.md:27–28` |

Die gesondert ausgewiesenen Starling-Folgekämpfe in K1 und K3 führen die Geschichte auch bei einer Niederlage weiter. Ihre Spitzen von 4.032 bzw. 2.271 würden den Vergleich der regulären Bosse verzerren. Die Einzelwerte führen beide Kämpfe mit ihren tatsächlichen Angriffen auf. `tools/balance/HX_gegner.md:30`.

Am Leuchtfeuer ist der Vergleich auf Seq 5, bei Ismay auf Seq 2 mit aktiver Gestalt gerechnet. Der Nenner ist der durchgelassene Schaden nach persönlicher Minderung, einschließlich tödlichem Überhang. Die erste Zahl ist der Anteil wirksamer Eigenheilung und verbrauchter Schilde, die zweite der zusätzliche Anteil aus höchstens zwei Heilmitteln pro Kampf bzw. Phasenkette. Voll vermiedene Treffer gehören nicht in diesen Nenner. Drei Seeds, normale Schwierigkeit, jeweils derselbe defensive Spielstil. Die komplette Matrix enthält auch je eine Elite je Kapitel und eine Gegenprobe ohne manuelle Abwehr. `tools/balance/HX_gegner.mjs:117`, `tools/balance/HX_gegner.mjs:196`, `src/core/CombatGegner.js:329`.

| Boss mit kapitelgerechtem Vorrat | Laterne | Faden | Maske | Echo | Kessel | Eisen | Schlüssel | Waage | Moor | Uhr | Quelle |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Leuchtfeuer · Eigenanteil + Mittel, % | 77 + 0 | 0 + 66 | 77 + 0 | 85 + 0 | 89 + 0 | 100 + 0 | 0 + 36 | 60 + 0 | 91 + 0 | 0 + 36 | `tools/balance/HX_gegner.md:83` |
| Ismay · Eigenanteil + Mittel, % | 87 + 0 | 0 + 76 | 93 + 0 | 100 + 0 | 93 + 0 | 100 + 0 | 0 + 49 | 98 + 0 | 100 + 0 | 0 + 49 | `tools/balance/HX_gegner.md:88` |

Der Unterschied ist spielpraktisch: Wer Ismay auf Faden mit Aschemantel, Fallhut und zwei Reeder-Tinkturen erreicht, deckt im Versuch 76 % aus dem Vorrat. Mit Ledermantel, Helm und zwei einfachen Tonika sind es 16 %. Beide Eingaben ändern sich gemeinsam. 100 % am Ende eines begrenzten Kampfes belegt keine dauerhafte Deckung. Die tatsächliche Spitze einer ganzen Runde und die nachfolgend verfügbare Konzentration entscheiden, ob die Figur weiterleben kann. `tools/balance/HX_gegner.md:58`, `tools/balance/HX_gegner.md:76`, `src/data/varrowmouth.js:99`.

### Kalibrierung mit Schlüssel und Eisen

Neu ausgeführt mit `node tools/balance/hu-lauf.mjs kalibrierung alle 1,2`. Beide sind Seq 5. Gemessen wurden zehn Runden an einem okkulten Prüfziel bzw. einer Dreiergruppe. „Vorbereitet“ verwendet Schichtglocke, Ofenkette, Waffenpflege und Wachstand. Sebs Richtwert beträgt rund 1.600 Schaden je Runde. Die Angabe nennt keine Zielzahl oder Trefferfolge. Quellen für sämtliche Tabellenwerte: `src/data/dunscarAnschlag.js:12`, `src/data/dunscarZirkel.js:149`, `tools/balance/hu-szenarien.mjs:9`, `tools/balance/hu-szenarien.mjs:44`, `tools/balance/hu-szenarien.mjs:55`, `tools/balance/hu-kampf.mjs:78`, `tools/balance/hu-lauf.mjs:51`.

| Dunscar-Profil | Seed 1 | Seed 2 | Ø Schaden/Runde | Abweichung von 1.600 |
|---|---:|---:|---:|---:|
| Übliche Ausrüstung, geübt, Einzelziel | 587,8 | 623,9 | 605,9 | −62,1 % |
| Vorbereitet, geübt, Einzelziel | 1.103,1 | 1.189,2 | 1.146,2 | −28,4 % |
| Vorbereitet, perfekte Angriffstakte, Einzelziel | 1.441,3 | 1.553,7 | 1.497,5 | −6,4 % |
| Vorbereitet, geübt, drei Ziele | 1.423,9 | 1.671,9 | 1.547,9 | −3,3 % |

Ein ausreichend ausgebautes Duo erreicht also die Größenordnung des Richtwerts. Die Deckungsproben verwenden ihre gemessenen Gegnerangriffe und LP-Verluste ohne nachträglichen Faktor. Bei Faden, Schlüssel und Uhr bedeutet ein direkter Heil-/Schildanteil von 0 %, dass in dieser Kategorie keine LP gebucht wurden. Die drei Pfade können Angriffe durch Fertigkeiten, Parade oder Ausweichen vermeiden und Gegenstände nutzen. `src/core/CombatGegner.js:304`, `src/core/CombatGegner.js:329`, `tools/balance/HX_pfade.md:139`.

### Dauerhafte Deckung und ihre Grenze

| Tatsächliche Zugfolge | Ergebnis am schwächeren Gegner | Gegenprobe mit demselben Build | Beleg |
|---|---|---|---|
| Zwei Moor auf Seq 5, je Uferhalt und Zug beenden, alle Abwehrtakte verfehlt | Gegen den Torfgänger stehen pro Figur 42 Heilung und 18 Schild höchstens 38 Rohschaden gegenüber. Nach Schild und Schadensminderung bleiben höchstens 15 LP plus 6 LP Fluchpreis. Die 2 AP und 7 Nerven fließen pro Runde zurück. Ohne Spielerschaden bleibt der Gegner außerhalb der Rage. Die Rotation ist dauerhaft. | Gegen die Torfgänger-Elite standen beide nach 120 Runden. Gegen die Namenlose verloren sie in Runde 32, gegen das Leuchtfeuer in Runde 22. Ein Seed für diese drei Gegenproben. | `tools/balance/HX_koop.md:39`, `tools/balance/HX_koop.mjs:188`, `src/core/CombatRunde.js:125` |
| Eisen auf Seq 3 in Gestalt, Eiserne Haut und Zug beenden | 188 Schild je Runde, stärkstmögliche Reihe beim Setzergassen-Wächter 144. Jeder Zug kostet 2 AP und 4 Nerven, der Build regeneriert 2 AP und 5 Nerven. Ohne Angriff kann das so weitergehen. | Derselbe Build verlor den reinen Abwehrkampf gegen Wetherby nach 754 und gegen den Sammler nach 186 Runden. | `tools/balance/HX_gegner_stand.mjs:5`, `src/data/calderwickErkunden.js:69`, `src/core/CombatGegner.js:135` |

Beim Doppel-Moor auf Seq 4 mit zwei persönlich geformten Relikten und reifer Gestalt brachte je ein Uferhalt pro Spieler zusammen **76 Heilung und 62 Schild je Ziel**. Beim Rundenwechsel kamen weitere **30 LP je Ziel** hinzu. Beide Relikte heilen, vorhandenes Gift verhindert einen zweiten gleichzeitig laufenden Giftstapel. Diese Ergebnisse rechtfertigen zusammen mit den Niederlagen am Leuchtfeuer und beim Sammler keinen allgemeinen Eingriff in Schild- oder Heilwerte. `src/core/CombatRunde.js:104`, `tools/balance/HX_koop.md:30`.

### Nachstellen

Im Repo-Stamm liefern diese Befehle die Gegner- und Sitzvergleiche, die Inventarprobe, die Kalibrierung und die Durchspielkontrolle. Die Standprobe für Eisen ist im Gegnervergleich enthalten. Der Durchspiel-Bot prüft seine eigene Zugwahl. Die Prozentwerte oben stammen aus den getrennten Verteidigungsproben. `tools/balance/HX_gegner_stand.mjs:5`, `tools/balance/HX_gegner.mjs:117`, `tools/durchspiel/gesamt.mjs:43`.

```sh
npm ci && npm test
node tools/balance/HX_gegner.mjs
node tools/balance/HX_koop.mjs
node tools/balance/HX_artefakt.mjs
node tools/balance/hu-lauf.mjs kalibrierung alle 1,2
npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --koop
```

## Geprüft, kein Fehler

- **Reihenfolge der Schadensdeckel.** In den 161 fertig geladenen Begegnungen mit `chapter === 2` oder Gebiet `wx_…` war kein offensiver Rundendeckel gesetzt. Starling in Kettlegate begrenzte dieselbe Probe auf 24 von 118 Gegner-LP. Gegen den Spieler wirkt der Aufladedeckel je Ring vor Schild und persönlicher Minderung. Bei 87 Höchst-LP und 12 Schild wurden aus einem übergroßen aufgeladenen Ring erst 48 Rohpunkte, dann 36 durchgelassene Punkte und schließlich 34 LP Verlust. Mehrere Ringe können zusammen mehr als 55 % kosten. `src/core/CombatGegner.js:62`, `src/core/CombatGegner.js:342`, `tools/balance/HX_koop.md:54`.
- **Blutung und Verfall.** Ein vollständig abgefangener Treffer legt keine neue Blutung an. Eine laufende Blutung oder der Zerfall des Rituals trifft die LP am Rundenende direkt. Im Labor kostete die laufende Blutung 3 LP und ließ alle 12 frisch aufgebauten Schildpunkte stehen. `src/core/CombatGegner.js:352`, `src/core/CombatRunde.js:51`, `tools/balance/HX_koop.md:66`.
- **Partnerheilung und Torf-Retter.** Gezielte Einzelheilung erreicht den gewählten stehenden Partner aus beiden Sitzen. Gruppenheilung benutzt den persönlichen Kontext des jeweils anderen Spielers. Ein Torf-Retter lässt einen getroffenen Spieler mit 1 LP stehen. Zwei gleichzeitig gewirkte Retter belegen denselben Vermerk. Zeitlich versetzt ist eine weitere Rettung möglich. `src/ui/UiKampf.js:455`, `src/core/CombatFertigkeit.js:335`, `src/core/CombatFertigkeit.js:366`, `src/core/CombatGruppe.js:233`, `tools/balance/HX_koop.md:7`.
- **Sequenz und Gestalt.** Der Sprung auf Seq 5, die Reifeschwelle der Gestalt und ihre persönlichen Effekte sind in den Vergleichswerten berücksichtigt. Die Heilmitteltabelle arbeitet mit den nach dem Laden wirksamen Werten. Kessels Heilmittelbonus wirkt auf Gegenstände. Moor hat für seine Heilfertigkeiten eine eigene LP- und Taktskalierung. `src/core/Pathways.js:149`, `src/core/Pathways.js:437`, `src/core/Pathways.js:490`, `src/core/CombatFertigkeit.js:131`, `src/core/GameState.js:942`.

# HX · Partnerheilung, Schadensdeckel und dauerhafte Deckung

`node tools/balance/HX_koop.mjs` lädt den zusammengebauten Spielinhalt und führt `Combat` mit beiden Sitzreihenfolgen aus. Bei den Einzelproben sind Konzentration, Restleben oder Schildvorrat ausdrücklich gesetzte Vorbedingungen. Der Dauerlauf verwendet die normalen Startwerte und den regulären Rundenwechsel. Alle Zahlen beziehen sich auf Normal. LP sind Lebenspunkte, K ist Konzentration.

## Wer erhält die Wirkung?

| Aktion | Wirker und Ziel | Kosten und Folge | Quelle |
|---|---|---|---|
| Einzelheilung `heal` | Moor kann sich selbst oder den stehenden Partner wählen. Der Höchstlebenanteil stammt vom Wirker. Andere Pfade heilen sich selbst. Lebensraub heilt den Angreifer. | Menü → `action.target` → `healTarget` → `withPartner` → `heal`, anschließend löscht `finally` das Ziel. Das Ergebnis gilt in beiden Richtungen. | `src/ui/UiKampf.js:366`, `src/ui/UiKampf.js:455`, `src/world/CombatSceneAblauf.js:94`, `src/core/CombatFertigkeit.js:117`, `:131`, `:200`, `:335`, `:352`, `src/core/Party.js:122` |
| Uferhalt, Moor ab Seq 6 | Heilt und schützt jeden Stehenden. Blutung endet beim Wirker. | Je Wirker 2 K, eigene Nerven nach Sequenz/Gewöhnung. Zwei Wirker dürfen im selben Durchgang handeln. | `src/data/packs/sequenzen/faehigkeiten2.json:2079`, `src/core/CombatGruppe.js:194`, `:216`, `src/core/CombatFertigkeit.js:219`, `:359`, `:363`, `:369` |
| Einzel-/Gruppenschild | `shield` wirkt auf den Wirker, `shield_all` auf alle Stehenden. Die Höhe berechnet sich aus Wirker-LP und `shield_mult`. Jeder hat ein eigenes Schildkonto. | Es hält über Zug- und Rundenwechsel. Abfang je Ring. Der Stapeldeckel erlaubt mindestens die Stärke einer einzelnen Anwendung. | `src/core/Combat.js:98`, `src/core/CombatFertigkeit.js:138`, `:143`, `:353`, `:360`, `src/core/CombatGegner.js:345`, `src/core/CombatRunde.js:30` |
| Torfschicht, Moor ab Seq 4 | Nur diese Heilfertigkeit wandelt ungeheilte Überschuss-LP in Schutz für dasselbe Ziel. | 5 K, Basis 18 Nerven. Jeder überschüssige Heilpunkt liefert 1 Schildpunkt bis zum Stapeldeckel. | `src/data/packs/sequenzen/neue_pfade.json:670`, `src/core/CombatFertigkeit.js:343`, `src/core/CombatGruppe.js:257` |
| Torf-Retter, Moor ab Seq 4 | Jeder stehende Spieler bekommt eine Rettung. Gleichzeitige Retter überschreiben den Urheber. Versetztes Wirken nach Verbrauch kann erneut retten. | 2 K, Basis 10 Nerven, einmal je Wirker/Kampf. Bei Auslösung 1 LP und gerundet 25 % der Ziel-LP × Schildmultiplikator des Wirkers. Kein Zurückholen bereits Gefallener. | `src/data/packs/sequenzen/faehigkeiten2.json:2139`, `src/core/CombatFertigkeit.js:55`, `:383`, `src/core/CombatGruppe.js:233`, `:249`, `src/core/kampfWerte.js:228` |
| Relikt des Verfalls | Ab dem ersten Rundenwechsel je aktivem Träger 6 % eigener Höchst-LP und 3 % der Höchst-LP des stehenden Partners. Jeder Anteil wird einzeln gerundet. Bei zwei Relikten heilen beide Quellen. Gift wird nur auf Gegner ohne laufenden Brand/Gift gelegt. | Automatisch, keine K/Nerven. Zwei Träger kosten zwei persönliche Relikte. Überheilung aus dem Relikt erzeugt keine Torfschicht. Das Heilungsverbot läuft durch `GameState.heal`. | `src/core/Seq4.js:774`, `src/core/Artifacts.js:31`, `:93`, `:106`, `src/core/CombatRunde.js:83`, `:104`, `src/core/GameState.js:896` |
| Heilmittel | `useItem` arbeitet im Inventar des Handelnden. Heilmittel heilen ihn. Jeder Spieler kann ein eigenes pro Runde einsetzen. | Verbrauch eines Stücks, kein K-Abzug. Der Rücksetzer läuft für jeden Kämpfer. | `src/core/CombatFertigkeit.js:89`, `:394`, `:400`, `src/core/GameState.js:942` |

## Sitztausch mit identischen Figuren

Moor Seq 5 hat 118 LP, Eisen Seq 8 hat 66 LP. Perfekter Torfschlag heilt den verletzten Eisen-Spieler. Vor Uferhalt stehen dessen Schilde bei 49. Ein ausgelöster Treffer verbraucht den ganzen Schild. Danach legt Eisen selbst Eisenhaut auf und fängt einen weiteren Ring ab. Beide Einsätze starten innerhalb des regulären K-Maximums. Quellen für sämtliche Messwerte dieser Tabelle sind `tools/balance/HX_koop.mjs:56` und `:86`.

| Moor-Wirker → Eisen-Ziel | Heilung | Ziel-Schild nach Uferhalt | Verdauung für Moor bei Uferhalt-Abfang | Verdauung für Moor bei anschließendem Eisenhaut-Abfang |
|---|---:|---:|---:|---:|
| P1 → P2 | 14 | 50 | 0 | 0 |
| P2 → P1 | 14 | 58 | +0,05 Prozentpunkte | +0,05 Prozentpunkte |

**STARK · Der Sitz bestimmt den Schilddeckel.** `addShield` fragt die Ziel-LP mit `withPlayer(n)` ab. Innerhalb des bereits eingetauschten P2-Kontexts führt `withPlayer(1)` den Rückruf direkt auf P2 aus. Daher wächst der Schild im zweiten Lauf über `round(66 × 0,75) = 50` hinaus. Hat P1 mehr Leben, begrenzt P2s kleinerer Vorrat vorzeitig. Ein einzelner starker Schild darf regulär über der 75-%-Marke liegen. Hier ist die einzelne Anwendung mit 9 deutlich kleiner. **Vorschlag, Sicherheit hoch:** Ziel-LP über das bereits vorhandene `asPlayer(n, fn)` lesen. Dadurch erhält dasselbe gemischte Paar denselben Schild gegen Namenlose und Leuchtfeuer in beiden Sitzordnungen. Im Beispiel stehen bis zum nächsten Verbrauch 8 zusätzliche Schildpunkte zur Verfügung. **Im PR behoben: nein.** `src/core/CombatFertigkeit.js:143`, `:363`, `src/core/CombatGruppe.js:249`, `:263`, `src/core/Party.js:136`.

**STARK · Abgefangener Schaden kann den falschen Trank verdauen.** Beim Treffer auf P2 läuft die Verbuchung schon in dessen Kontext. Für P1-Moor als Wirker liest `withPlayer(1)` dadurch den Pfad von P2-Eisen und verwirft den Zuschlag. Mit P2-Moor geht der gemessene Zuschlag von 0,05 Prozentpunkten an P2, der Verbrauch steht dennoch unter `1:moor_shield`. Ein weiterer Auslöser ist die fortgeschriebene Herkunft. Nach restlosem Verbrauch von P2-Moors Schild bleibt `shieldFrom` auf P2. P1s neue Eigen-Eisenhaut lässt das Feld stehen und schreibt ihren Abfang erneut P2-Moor gut. **Vorschlag, Sicherheit hoch:** Wirker sowohl bei der Pfadprüfung als auch bei der Gutschrift mit `asPlayer` adressieren. Herkunft bei Verbrauch löschen und bei einem neuen Schild eindeutig setzen. Bei gemischten Restvorräten die gewünschte Zuordnung festlegen. Der einzelne falsche Zuschlag zählt gegen das Kampflimit von 6 Schildauslösungen. Wexmoors und Dunscars Folgetreffer ändern ihre Wucht dadurch um 0 Punkte. **Im PR behoben: nein.** `src/core/CombatGegner.js:298`, `:345`, `src/core/CombatFertigkeit.js:168`, `:174`, `:353`, `:363`, `src/core/Party.js:137`, `src/core/Pathways.js:317`, `tools/balance/HX_koop.mjs:108`.

## Was zwei Heiler je Runde leisten

Uferhalt beginnt hier bei 5 Rest-LP je Figur und 0 Schild. Jeder Wirker setzt die Fähigkeit genau einmal ein. Alle Tabellenwerte kommen aus `tools/balance/HX_koop.mjs:115`, `:125`, `:138`. Bei Seq 4 tragen beide ihr persönlich aus fünf erbeutbaren Artefakten aus Kettlegate und Wexmoor geformtes Relikt, haben bei 60 % Verdauung die Gestalt angenommen und das Höchstleben neu berechnet. Die Materialauswahl steht in `tools/balance/HX_koop.mjs:23`. Die Beutequellen und das Verfahren stehen in `src/data/pathways.json:1749`, `:1779`, `:2099`, `:2170`, `:2199`, `src/core/Seq4.js:781` und `src/core/Pathways.js:1239`. Die Solo-Wirkung einer einzelnen Fertigkeit unterscheidet sich von der Heilung einer ganzen Gruppe.

| Moor-Duo | Je Wirker | LP und Schild je Figur nach dem ersten Einsatz | LP und Schild je Figur nach dem zweiten Einsatz | Zusätzliche Heilung beim Wechsel je Figur |
|---|---|---|---|---|
| Seq 6, 87 Höchst-LP | 2 K, 7 Nerven | 24 LP / 7 Schild | 43 LP / 14 Schild | 0 |
| Seq 4, 330 Höchst-LP | 2 K, 1 Nerv | 43 LP / 31 Schild | 81 LP / 62 Schild | 30 LP durch beide Relikte (20 + 10) |

### Kann das beliebig lange halten?

Ein Moor-5-Duo kann gegen den gewöhnlichen Torfgänger **unbegrenzt alle Ringe verfehlen und überleben**. Beide wirken Uferhalt, beenden ihren Zug und teilen keinen Schaden aus. Pro Person liefern zwei Uferhalte bis zu 42 LP und 18 Schild. Das zweite Herz zahlt je Wechsel 2 K aus und löscht ungenutzte K. Atemperle und Blutsalz-Phiole liefern zusammen 9 Nerven. Nach 2 Gebietsabzug bleiben die erforderlichen 7. Die LP-Flüche kosten zusammen 6 LP je Wirker und Runde. Der Gegner hat weder Schadenssteigerung noch Nachschlag oder Aufladung. Bei vollen Gegner-LP trifft seine stärkste Reihe mit 38 Rohschaden je Ziel. Nach Schild und persönlichem Faktor 0,76 verbleiben höchstens 15 LP Schaden. Schon der nächste Einsatz beider Spieler füllt diese Lücke einschließlich Fluchpreis. Weil Uferhalt weder Schaden noch Gift auslöst, bleibt der Gegner außerhalb der Rage. Das ist eine stabile Warteschleife bei einem gewöhnlichen Gegner im passenden Kapitel. `tools/balance/HX_koop.mjs:188`, `:197`, `src/data/pathways.json:1749`, `:1779`, `:3399`, `src/data/wexmoor.json:16484`, `:16658`, `src/core/CombatGegner.js:126`, `:135`, `:239`, `:265`, `src/core/CombatRunde.js:64`, `:125`, `src/core/CombatFertigkeit.js:222`, `src/ui/UiKampf.js:343`.

Die Gegenprobe benutzt dieselben drei erreichbaren Artefakte pro Spieler. Ein Lauf je Gegner und Gruppengröße, Zufallsstart 193, Normal, ohne Verbrauchsgüter, Ausweichen, Parieren, Waffentreffer oder Ersatz für gefallene Wirker. Der Lauf endet nach höchstens 120 vollständig gespielten Runden. „Steht“ bezeichnet einen laufenden Kampf. Die Spitze ist die höchste beobachtete Summe angesetzter Rohschäden für eine Figur während eines Gegnerzuges, vor Aufladedeckel, Schild und persönlicher Minderung. Gegner und Artefakte werden aus den Spieldaten konstruiert. Alle Ergebniszahlen stammen aus `tools/balance/HX_koop.mjs:188`, `:221`, `:246`.

| Gegner in Wexmoor | Solo, Ende oder Tiefststand | Zwei Moor, Ende oder Tiefststand | Spitze je Figur solo / zu zweit |
|---|---|---|---:|
| Torfgänger | Steht nach 120, mindestens 2 LP | Stehen nach 120, mindestens 103 LP | 38 / 38 |
| Torfgänger-Elite | Niederlage in Runde 11 | Stehen nach 120, mindestens 50 LP | 86 / 86 |
| Namenlose | Niederlage in Runde 8 | Niederlage in Runde 32 | 84 / 140 |
| Leuchtfeuer | Niederlage in Runde 3 | Niederlage in Runde 22 | 147 / 126 |

Der Elitelauf belegt das Überleben für diesen Angriffsmix. Bei den beiden Bossen steigt der Schaden pro Runde, am Leuchtturm stehen nach Gebietsabzug außerdem nur 6 der 7 benötigten Nerven zur Verfügung. Am Folgegegner wächst damit auch die Bedeutung einer erfolgreichen Parade oder eines rechtzeitigen Angriffs. Für einen allgemeinen Heiler-Nerf liefert diese Gegenprobe keine Grundlage. `src/data/wexmoor.json:16474`, `:16818`, `:17011`, `src/core/Combat.js:314`, `src/core/CombatGegner.js:159`, `:267`, `tools/balance/HX_koop.mjs:246`.

## Rundendeckel, Aufladeschläge und Blutung

Eine Prüfung der aufgebauten Inhalte fand **0 offensive Rundendeckel in 161 Begegnungen** mit `chapter === 2` oder `wx_`-Gebiet. Der gegnerische Rundendeckel sitzt hinter Sequenzschranke, Rüstung und gegnerischem Panzer und gilt kumuliert für den aktuellen Gegner. Sein Zähler wird beim Rundenwechsel zurückgesetzt. Quelle der Zählung und Stichproben sind `tools/balance/HX_koop.mjs:149`, `:153`, `:268`. Die Spielrechnung steht in `src/core/CombatGruppe.js:23`, `src/core/CombatGegner.js:49`, `src/core/CombatRunde.js:30`.

| Probe · Angriff in Höhe von 60 % der Gegner-LP, gerundet, Rüstung durchdrungen | Höchst-LP Gegner | Rundendeckel | Tatsächlicher LP-Verlust |
|---|---:|---:|---:|
| Starling in Kettlegate | 118 | 20 % | 24 |
| Torfgänger | 165 | 0 | 99 |
| Namenlose | 353 | 0 | 212 |
| Grauspäher | 980 | 0 | 588 |

Beim Schlag **gegen den Spieler** gilt je Ring eine andere Reihenfolge. Eine erfolgreiche Abwehr fängt den Ring ganz ab. Beim Fehlschlag wird nach dem eventuellen `stark`-Multiplikator der aufgeladene Rohschaden auf gerundet 55 % der Ziel-Höchst-LP beschränkt. Nun wird der Schild abgezogen, gegebenenfalls halbiert der Hund den Rest, danach wirkt `damage_taken`. Ein bereits laufender Blutungstick und der Ritualzerfall gehen direkt an `GameState.damage`. Ein vollständig abgefangener Treffer legt keine neue Blutung an. Mehrere Ringe können zusammen mehr als 55 % kosten. `src/core/kampfWerte.js:121`, `src/core/CombatGegner.js:159`, `:329`, `:342`, `:350`, `src/core/GameState.js:909`, `src/core/CombatRunde.js:51`, `:58`.

| Gleicher aufgeladener Laborring auf Moor 6, 87 LP und 12 Schild | Nach Rohdeckel | Rest nach Schild | Faktor | LP-Verlust | Folgerunde mit frischem Schild 12 |
|---|---:|---:|---:|---:|---|
| Ohne Metronom | 48 | 36 | 0,95 | 34 | 3 LP Blutung, 12 Schild übrig |
| Mit Metronom ohne Feder | 48 | 36 | 1,0925 | 39 | 3 LP Blutung, 12 Schild übrig |

Beide Laborangriffe liegen bewusst über der Deckelschwelle. Das Metronom multipliziert den persönlichen Schaden nach Abzug des Schilds. Quellen aller Werte sind `src/data/pathways.json:3161`, `src/data/packs/sequenzen/neue_pfade.json:566`, `tools/balance/HX_koop.mjs:159`, `:171`.

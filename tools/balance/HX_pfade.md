# HX · Heilung und Schilde aller zehn Pfade

## Freischaltungen von Sequenz 9 bis 1

Je Feld stehen die neu erlernten **Kampffertigkeiten / Weltfähigkeiten** mit Heilung, Schild, Lebensraub, Rettung oder Heilmittelwirkung. Jede Stufe behält die zuvor erlernten Fähigkeiten. Die Quellen der gezählten Einträge stehen bei ihrem Namen in den folgenden Tabellen. Der Inhaltsaufbau lädt die Stamm- und Zusatzfertigkeiten einschließlich der dritten Moor-Fertigkeit. Beim einmaligen Nachbarpfadwechsel bleiben die früheren Sequenzen dem alten Pfad zugeordnet. Belege in `src/data/sequenzen.js:117–147`, `src/data/faehigkeiten.js:35–43` und `src/core/Pathways.js:410–426,530–545`.

| Pfad | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 | 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Laterne | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Faden | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Maske | 1 / 0 | 1 / 0 | 0 / 0 | 2 / 0 | 0 / 0 | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 |
| Echo | 0 / 0 | 0 / 0 | 2 / 0 | 1 / 0 | 1 / 0 | 2 / 0 | 1 / 0 | 2 / 0 | 2 / 0 |
| Kessel | 1 / 1 | 0 / 0 | 0 / 1 | 2 / 0 | 1 / 1 | 0 / 0 | 1 / 1 | 0 / 1 | 1 / 1 |
| Eisen | 0 / 1 | 2 / 0 | 0 / 0 | 2 / 0 | 0 / 0 | 0 / 1 | 1 / 0 | 1 / 1 | 1 / 0 |
| Schlüssel | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Waage | 1 / 0 | 2 / 0 | 1 / 0 | 2 / 0 | 2 / 0 | 1 / 1 | 2 / 0 | 2 / 0 | 2 / 1 |
| Moor | 2 / 0 | 1 / 0 | 2 / 0 | 2 / 0 | 1 / 0 | 3 / 0 | 2 / 0 | 2 / 1 | 2 / 0 |
| Uhr | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 1 |

## Kampffertigkeiten

H bezeichnet Heilung in LP, S den Schildvorrat vor Schadensminderung. „Alle“ gilt pro stehendem Spieler und schließt den Wirkenden ein. Bei H ohne diesen Zusatz kann nur der aktuelle Moorpfad das Heilziel frei wählen. D ist die Summe der vom Gegnercode zurückgegebenen unmittelbaren Treffer aller Ziele. Rüstung, Panzer und der gegnerische Rundendeckel beeinflussen D. Beim Todesstoß kann D die verbleibenden Gegner-LP überschreiten. Belege in `src/core/CombatFertigkeit.js:199–204,239–248,269–275,335–380` und `src/core/CombatGegner.js:49–85`.

Vor dem Pfeil steht der Datenwert, dahinter die Menge bei Freischaltung im reinen Pfad, Startinventar und gutem Takt. Das ist eine Referenz für die Formel. Die Gegnervergleiche im Bericht verwenden Kapitel-Ausrüstung. Die LP-Tafel unten macht die Beispielwerte nachrechenbar. AP/N gibt Konzentration und tatsächlich abgezogene Nerven bei Freischaltung an. Ein Klammerpaar nennt die anschließende Rückgabe in derselben Reihenfolge. Die Spalte „Einsätze/Runde“ rechnet einen vollen AP- und Nervenvorrat am Anfang des eigenen Zuges durch, ohne weitere Gegenstände oder andere Aktionen. Für die Menge einer solchen Runde multipliziere diesen Faktor mit dem Einzelwert und begrenze H am fehlenden Leben und S am Stapeldeckel. Bei D ist jeder tatsächliche Treffer einzeln zu werten. Der Faktor ist die finanzierbare Spitze für genau diese Fertigkeit. Der nächste Zug beginnt mit dem tatsächlich erwirtschafteten Rest. Der normale Angriff beendet den Zug und bringt 1 bzw. bei präzisem Timing 2 AP vor Passiven. Erfolgreiche Paraden füllen zusätzlich 1 AP vor Passiven. Belege in `src/core/CombatGruppe.js:175–181`, `src/core/CombatFertigkeit.js:53–69,215–225,325–333,352–357,532–534`, `src/core/CombatGegner.js:329–335` und `src/world/CombatSceneAblauf.js:240–252`.

| Pfad, Seq | Fähigkeit | Je Einsatz (Basis → Referenz) | AP / N (Rückgabe) | Einsätze/Runde | Datenquelle |
|---|---|---|---|---:|---|
| Laterne 5 | Flammenmantel | S 16 → 21 | 3 / 13 | 2× | [F:103](../../src/data/packs/sequenzen/faehigkeiten2.json#L103) |
| Maske 9 | Trugbild | S 10 → 10 | 2 / 6 | 3× | [P:449](../../src/data/pathways.json#L449) |
| Maske 8 | Doppelgänger | S 8 → 8 | 2 / 6 | 3× | [F:510](../../src/data/packs/sequenzen/faehigkeiten2.json#L510) |
| Maske 6 | Spiegelbild | S 24 → 24 | 4 / 18 | 1× | [P:535](../../src/data/pathways.json#L535) |
| Maske 6 | Zweite Haut | S 10 → 10 | 2 / 7 (+0 / +10) | 3× | [F:557](../../src/data/packs/sequenzen/faehigkeiten2.json#L557) |
| Maske 3 | Stehendes Gesicht | S 26 → 68 | 4 / 34 | 2× | [F:635](../../src/data/packs/sequenzen/faehigkeiten2.json#L635) |
| Echo 7 | Seelenzug | Raub 50 % D | 4 / 9 | 1× | [P:704](../../src/data/pathways.json#L704) |
| Echo 7 | Seelenfaden | Raub 100 % D | 2 / 3 | 3× | [F:776](../../src/data/packs/sequenzen/faehigkeiten2.json#L776) |
| Echo 6 | Chorschild | S alle 10 → 10 | 2 / 3 (+0 / +10) | 3× | [F:797](../../src/data/packs/sequenzen/faehigkeiten2.json#L797) |
| Echo 5 | Stillgesang | Raub 60 % D | 5 / 12 | 1× | [P:785](../../src/data/pathways.json#L785) |
| Echo 4 | Restton | Raub 60 % D | 5 / 38 (+0 / +10) | 1× | [H:651](../../src/data/packs/sequenzen/seq_4_bis_1.json#L651) |
| Echo 4 | Beschlagenes Wort | Raub 50 % D | 3 / 8 | 2× | [F:845](../../src/data/packs/sequenzen/faehigkeiten2.json#L845) |
| Echo 3 | Nachrufzug | Raub 60 % D | 6 / 56 | 1× | [H:705](../../src/data/packs/sequenzen/seq_4_bis_1.json#L705) |
| Echo 2 | Uferlaut | Raub 60 % D | 6 / 93 | 1× | [H:757](../../src/data/packs/sequenzen/seq_4_bis_1.json#L757) |
| Echo 2 | Küstenlaut | Raub 40 % D | 4 / 19 | 2× | [F:900](../../src/data/packs/sequenzen/faehigkeiten2.json#L900) |
| Echo 1 | Ausgehört | H alle 20 → 20<br>Raub 60 % D | 6 / 134 | 1× | [H:806](../../src/data/packs/sequenzen/seq_4_bis_1.json#L806) |
| Echo 1 | Letztes Zuhören | H alle 15 → 15 | 4 / 20 (+0 / +20) | 2× | [F:929](../../src/data/packs/sequenzen/faehigkeiten2.json#L929) |
| Kessel 9 | Wundsalbe | H 14 → 14 | 2 / 6 | 3× | [P:859](../../src/data/pathways.json#L859) |
| Kessel 6 | Lebenselixier | H 30 → 30<br>S 14 → 14 | 3 / 11 | 2× | [P:957](../../src/data/pathways.json#L957) |
| Kessel 6 | Destillat | H 18 → 18 | 2 / 7 (+1 / +0) | 5× | [F:1040](../../src/data/packs/sequenzen/faehigkeiten2.json#L1040) |
| Kessel 5 | Wandlungstrunk | H 12 → 12<br>S 12 → 17 | 3 / 12 (+0 / +14) | 2× | [F:1061](../../src/data/packs/sequenzen/faehigkeiten2.json#L1061) |
| Kessel 3 | Kreislaufsud | H alle 24 → 24 | 3 / 21 | 2× | [F:1118](../../src/data/packs/sequenzen/faehigkeiten2.json#L1118) |
| Kessel 1 | Unverlorener Rest | H alle 40 → 40<br>S alle 20 → 87 | 4 / 45 (+2 / +0) | 3× | [F:1175](../../src/data/packs/sequenzen/faehigkeiten2.json#L1175) |
| Eisen 8 | Eiserne Haut | S 16 → 16 | 2 / 6 | 3× | [P:1108](../../src/data/pathways.json#L1108) |
| Eisen 8 | Deckung | S 8 → 8 | 2 / 6 (+1 / +0) | 5× | [F:1230](../../src/data/packs/sequenzen/faehigkeiten2.json#L1230) |
| Eisen 6 | Unbeugsam | H 10 → 10<br>S 30 → 37 | 3 / 10 | 2× | [P:1168](../../src/data/pathways.json#L1168) |
| Eisen 6 | Hafenmauer | S alle 14 → 17 | 2 / 6 | 3× | [F:1281](../../src/data/packs/sequenzen/faehigkeiten2.json#L1281) |
| Eisen 3 | Gegenlast | S 30 → 113 | 3 / 18 | 2× | [F:1361](../../src/data/packs/sequenzen/faehigkeiten2.json#L1361) |
| Eisen 2 | Tragwerkstoß | S 30 → 143 | 6 / 71 | 1× | [H:1180](../../src/data/packs/sequenzen/seq_4_bis_1.json#L1180) |
| Eisen 1 | Bleibende Stütze | H alle 20 → 20<br>S alle 40 → 210 | 4 / 40 | 2× | [F:1420](../../src/data/packs/sequenzen/faehigkeiten2.json#L1420) |
| Waage 9 | Pfanddruck | S 4 → 4 | 2 / 6 | 3× | [N:28](../../src/data/packs/sequenzen/neue_pfade.json#L28) |
| Waage 8 | Gegengewicht | S 6 → 6 | 3 / 10 | 2× | [N:57](../../src/data/packs/sequenzen/neue_pfade.json#L57) |
| Waage 8 | Bleizunge | S 6 → 6 | 2 / 6 | 3× | [F:1774](../../src/data/packs/sequenzen/faehigkeiten2.json#L1774) |
| Waage 7 | Fristpfand | S 8 → 8 | 4 / 17 | 1× | [N:88](../../src/data/packs/sequenzen/neue_pfade.json#L88) |
| Waage 6 | Ausgleichshieb | S 10 → 10 | 4 / 18 | 1× | [N:129](../../src/data/packs/sequenzen/neue_pfade.json#L129) |
| Waage 6 | Ausgleich | S alle 8 → 8 | 2 / 7 | 3× | [F:1824](../../src/data/packs/sequenzen/faehigkeiten2.json#L1824) |
| Waage 5 | Pfandsaldo | S 12 → 15 | 5 / 13 | 1× | [N:181](../../src/data/packs/sequenzen/neue_pfade.json#L181) |
| Waage 5 | Offener Saldo | S 10 → 13 | 3 / 13 | 2× | [F:1849](../../src/data/packs/sequenzen/faehigkeiten2.json#L1849) |
| Waage 4 | Pfandabruf | S 18 → 46 | 5 / 34 | 1× | [N:237](../../src/data/packs/sequenzen/neue_pfade.json#L237) |
| Waage 3 | Saldenstoß | S 23 → 66 | 6 / 49 | 1× | [N:293](../../src/data/packs/sequenzen/neue_pfade.json#L293) |
| Waage 3 | Halber Ton tiefer | S alle 18 → 51 | 4 / 33 (+0 / +14) | 2× | [F:1900](../../src/data/packs/sequenzen/faehigkeiten2.json#L1900) |
| Waage 2 | Gegenbuchung | S 30 → 110<br>S alle 15 → 55 | 6 / 83 | 1× | [N:341](../../src/data/packs/sequenzen/neue_pfade.json#L341) |
| Waage 2 | Gegenbuchung | S 20 → 73<br>Raub 30 % D | 4 / 42 | 2× | [F:1936](../../src/data/packs/sequenzen/faehigkeiten2.json#L1936) |
| Waage 1 | Letzte Quittung | S 40 → 166 | 6 / 120 | 1× | [N:389](../../src/data/packs/sequenzen/neue_pfade.json#L389) |
| Waage 1 | Quittung | S alle 30 → 125 | 4 / 46 (+2 / +0) | 3× | [F:1974](../../src/data/packs/sequenzen/faehigkeiten2.json#L1974) |
| Moor 9 | Schlickgriff | H 4 → 8 | 2 / 6 | 3× | [N:456](../../src/data/packs/sequenzen/neue_pfade.json#L456) |
| Moor 9 | Torfschlag | H 3 → 7 | 1 / 4 | 6× | [F:2012](../../src/data/packs/sequenzen/faehigkeiten2.json#L2012) |
| Moor 8 | Namenslast | H 7 → 12 | 3 / 10 | 2× | [N:485](../../src/data/packs/sequenzen/neue_pfade.json#L485) |
| Moor 7 | Torfdruck | H 9 → 15 | 4 / 17 | 1× | [N:515](../../src/data/packs/sequenzen/neue_pfade.json#L515) |
| Moor 7 | Schichtwechsel | S 8 → 8 | 2 / 6 | 3× | [F:2057](../../src/data/packs/sequenzen/faehigkeiten2.json#L2057) |
| Moor 6 | Uferhand | H 11 → 18 | 4 / 18 | 1× | [N:555](../../src/data/packs/sequenzen/neue_pfade.json#L555) |
| Moor 6 | Uferhalt | H alle 12 → 19<br>S alle 6 → 7 | 2 / 7 | 3× | [F:2079](../../src/data/packs/sequenzen/faehigkeiten2.json#L2079) |
| Moor 5 | Schichtschluss | H 20 → 29 | 5 / 13 | 1× | [N:607](../../src/data/packs/sequenzen/neue_pfade.json#L607) |
| Moor 4 | Torfschicht | H 26 → 45<br>Überheilung → S | 5 / 35 | 1× | [N:669](../../src/data/packs/sequenzen/neue_pfade.json#L669) |
| Moor 4 | Begraben | H 14 → 33 | 3 / 19 | 2× | [F:2128](../../src/data/packs/sequenzen/faehigkeiten2.json#L2128) |
| Moor 4 | Torf-Retter | Retter → 1 LP + 74 S bei Auslösung am eigenen Ziel | 2 / 19 | 1× | [F:2139](../../src/data/packs/sequenzen/faehigkeiten2.json#L2139) |
| Moor 3 | Sedimentgriff | H 34 → 55 | 6 / 52 | 1× | [N:726](../../src/data/packs/sequenzen/neue_pfade.json#L726) |
| Moor 3 | Namen im Boden | H alle 24 → 45 | 4 / 34 | 2× | [F:2167](../../src/data/packs/sequenzen/faehigkeiten2.json#L2167) |
| Moor 2 | Uferschlick | H 44 → 70 | 6 / 85 | 1× | [N:774](../../src/data/packs/sequenzen/neue_pfade.json#L774) |
| Moor 2 | Vergessensrand | H 26 → 52 | 4 / 42 | 2× | [F:2200](../../src/data/packs/sequenzen/faehigkeiten2.json#L2200) |
| Moor 1 | Fehlstellenruf | H 57 → 87<br>S alle 20 → 116 | 6 / 122 | 1× | [N:822](../../src/data/packs/sequenzen/neue_pfade.json#L822) |
| Moor 1 | Fehlstelle | H alle 38 → 68 | 4 / 46 | 2× | [F:2227](../../src/data/packs/sequenzen/faehigkeiten2.json#L2227) |

### Formeln, Takt und Schutzdauer

- **Heilung.** Außerhalb des aktuellen Moorpfads ist H ein fester Betrag. Moor erhält `rund((Basis + 0,08 × Höchst-LP des Wirkenden) × Takt)`. Bester gewerteter Takt je Einsatz gibt ×1,30 für Meister, ×1,15 für perfekt, sonst ×1. Ein Fehltakt verhindert die direkte Heilung nicht. Uferhalt hat null Treffer und keinen Präzisionsbalken, deshalb ist sein Taktfaktor immer 1. Bei H alle bestimmt das Höchstleben des Wirkenden auch die absolute Heilmenge für den Partner. Heilung endet bei dessen Höchstleben. Die Heilmittel-Passive greift beim Verbrauchsmittel. Quellen `src/core/kampfWerte.js:279–290,339–349`, `src/core/CombatFertigkeit.js:131–135,233–236,335–352,366–379`, `src/core/GameState.js:896–905,942`.
- **Schild.** Ein Einsatz gibt `rund(Basis × max(1, Wirker-Höchst-LP / 80) × shield_mult)`. Moor bekommt als Halbgott ×1,25. Je Auftrag gilt `max(Alt, min(Alt + Gabe, max(Gabe, rund(0,75 × Ziel-Höchst-LP))))`. Ein großer Einzelauftrag kann den 75-%-Wert übertreffen. Bei Gruppenschild von P2 auf P1 liest der verschachtelte Aufruf das Maximum von P2 als Zielwert, weil `withPlayer(1)` im bereits eingetauschten Zustand direkt ausführt (`src/core/Party.js:136–138`). Bei Gegenbuchung des Waage-Hauptpfads (Seq 2) erhält der Wirkende beide Aufträge nacheinander. Restschutz überdauert den Rundenwechsel, beim nächsten Kampf startet er bei null. Quellen `src/core/CombatFertigkeit.js:137–146,353,360–364`, `src/core/Combat.js:99–103`, `src/core/CombatGegner.js:342–352`, `src/core/CombatRunde.js:65–86`, `src/core/Pathways.js:153`.
- **Moor-Sonderfälle.** Torfschicht wandelt die Differenz zwischen angebotener und tatsächlich gebuchter Heilung 1:1 in Schild am Ziel um, ohne weiteren Schildmultiplikator. Torf-Retter kann jeder Wirkende einmal je Kampf auslegen. Jeder stehende Empfänger erhält einen Schutzvermerk. Beim tödlichen Treffer bleibt er bei 1 LP und bekommt `rund(0,25 × Ziel-Höchst-LP × Schildmultiplikator des Retters)` als Schild, auch bei Heilsperre. Zwei zugleich vergebene Retter überschreiben den Vermerk. Quellen `src/core/CombatGruppe.js:220–245,257–265`, `src/core/CombatFertigkeit.js:53–56,383–386`, `src/core/kampfWerte.js:228`.
- **Kosten.** Der Kampf hat für diese Fertigkeiten keine Zeit-Abklingzeit. Für einen Datensatz ohne eigene Nervenkosten gelten für 1–6 AP die Grundlagen 4/6/10/16/22/30. Die Nerven bei späteren Einsätzen betragen mindestens 1 und sonst gerundet `Basis × max(1, Pfad-Nervenvorrat/120) × max(0,4; 1 − 0,15 × seit Freischaltung erreichte Sequenzen) × skill_composure`. Der Torf-Retter hat die oben genannte Einmalgrenze. Begraben kann wiederholt heilen, sein Betäubungseffekt hat separat eine Gegnersperre. Quellen `src/core/Pathways.js:270–280,552–570`, `src/core/CombatFertigkeit.js:53–69,295–300`.
- **Gestalt und Reife.** Die Gestalt wird auf Seq 4 ab 50 % Verdauung und auf den tieferen Sequenzen verfügbar. Beim Annehmen müssen mindestens 30 Nerven und unter 15 % Unruhe vorliegen. Aktive Gestalt multipliziert Angriff mit 1,30 und eingehenden LP-Schaden mit 0,80. Reife gibt zusätzlich ×1,10 Angriff auch außerhalb der Gestalt, sobald Seq 4 halb verdaut bzw. eine tiefere Sequenz erreicht ist. Gestalt wandelt Treffer und Brand der Fähigkeiten von Seq 4 bis 1 um. Das erhöht D und damit ggf. Lebensraub. Für direkte H- und S-Felder gilt weiterhin ihre jeweilige Formel. Beim Welt-Tick kostet die Gestalt 1,5 Nerven/s, auf Seq 4/3 kommen 1,5/0,7 Unruhe/s hinzu. Quellen `src/core/Pathways.js:215–232,437,530–545,1184–1186,1231–1234,1276,1301–1307`, `src/data/halbgottFertigkeiten.js:26–34,89–103`. Die Gestaltanker positionieren den Leuchteffekt am Sprite. Quellen `src/data/gestaltAnker.js:6` und `src/world/CombatSceneBuehne.js:289–295`.

### Höchst-LP der Formelbeispiele

Diese absoluten Zahlen stammen aus dem Startinventar, dem jeweiligen Pfadwachstum, den bereits erreichten Passiven und den Sprungausgleichen auf Seq 5 und 4. In der realen Ausrüstung zählt jeweils das aktuelle Höchstleben. Quellen `src/core/Pathways.js:434–445,453–474,478–509`, `src/data/sequenzen.js:19–24` und die nach Pfad aufgeschlüsselten Daten in P, N und H.

| Pfad | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 | 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Laterne | 45 | 50 | 68 | 78 | 106 | 212 | 232 | 292 | 328 |
| Faden | 44 | 48 | 56 | 64 | 87 | 174 | 192 | 247 | 280 |
| Maske | 45 | 50 | 60 | 70 | 95 | 190 | 210 | 270 | 306 |
| Echo | 44 | 48 | 56 | 64 | 87 | 174 | 192 | 247 | 280 |
| Kessel | 46 | 52 | 69 | 81 | 110 | 220 | 242 | 313 | 346 |
| Eisen | 58 | 66 | 82 | 98 | 137 | 274 | 300 | 381 | 420 |
| Schlüssel | 45 | 50 | 60 | 70 | 95 | 190 | 210 | 270 | 306 |
| Waage | 46 | 52 | 64 | 76 | 103 | 206 | 228 | 293 | 332 |
| Moor | 52 | 59 | 73 | 87 | 118 | 236 | 260 | 330 | 372 |
| Uhr | 45 | 50 | 60 | 70 | 95 | 190 | 210 | 276 | 306 |

## Weltfähigkeiten und Vorbereitung

Die Weltleiste prüft den Szenenzustand. In einer laufenden Kampfrunde erzeugt ihr Einsatz daher 0 H/S. Eine vorab gewirkte Tinktur und mitgebraute Heilmittel können den nächsten Kampf beeinflussen. Die Pause läuft in Sekunden Spielzeit. N/U gibt beim Erlernen abgezogene Nerven und den Unruhe-Grundwert an. Nerven folgen gerundet `Datenbasis × 2,5 × max(1, Pfad-Nervenvorrat/120)`, positive Kosten mindestens 1. Der tatsächliche Unruheanstieg folgt den aktiven Passiven. Heilprozent bezieht sich bei Partnerheilung auf jedes eigene LP-Maximum. Quellen `src/ui/UiHud.js:399–413`, `src/core/Talents.js:93–100,117–137,212–238,248–255`, `src/core/Pathways.js:278–280,565–577`, `src/world/WeltGimmicks.js:170–186,229–239`.

| Pfad, Seq | Fähigkeit | Menge je Einsatz | N / U | Pause (s) | Datenquelle |
|---|---|---|---:|---:|---|
| Kessel 9 | Kräuterwickel | H 20 % eigenes Maximum | 10 / 0 | 240 | [F:979](../../src/data/packs/sequenzen/faehigkeiten2.json#L979) |
| Kessel 7 | Stärkende Tinktur | Heilmittel ×1,5 für 240 s | 15 / 2 | 300 | [F:1025](../../src/data/packs/sequenzen/faehigkeiten2.json#L1025) |
| Kessel 5 | Schnellbrand | H 35 % eigenes Maximum | 30 / 3 | 360 | [F:1072](../../src/data/packs/sequenzen/faehigkeiten2.json#L1072) |
| Kessel 3 | Zehrende Wandlung | H 25 % vom eigenen Maximum je besiegtem Kartengegner, höchstens 1 Gegner | 61 / 4 | 420 | [F:1128](../../src/data/packs/sequenzen/faehigkeiten2.json#L1128) |
| Kessel 2 | Abwärme | H 30 % eigenes Maximum<br>2 Heilmittel brauen | 0 / 0 | 480 | [F:1160](../../src/data/packs/sequenzen/faehigkeiten2.json#L1160) |
| Kessel 1 | Kreislauf | H 100 % eigenes Maximum pro Spieler<br>H 10 % vom eigenen Maximum je besiegtem Kartengegner, höchstens 10 Gegner | 0 / 0 | 600 | [F:1186](../../src/data/packs/sequenzen/faehigkeiten2.json#L1186) |
| Eisen 9 | Zähne zusammen | H 15 % eigenes Maximum | 0 / 0 | 240 | [F:1219](../../src/data/packs/sequenzen/faehigkeiten2.json#L1219) |
| Eisen 4 | Standhaft | H 20 % eigenes Maximum | 40 / 3 | 420 | [F:1345](../../src/data/packs/sequenzen/faehigkeiten2.json#L1345) |
| Eisen 2 | Widerlager | H 30 % eigenes Maximum | 77 / 4 | 480 | [F:1399](../../src/data/packs/sequenzen/faehigkeiten2.json#L1399) |
| Waage 4 | Pfandkörper | LP/Nerven bis zum Mittelwert aller Anteile anheben | 47 / 3 | 420 | [F:1887](../../src/data/packs/sequenzen/faehigkeiten2.json#L1887) |
| Waage 1 | Schuld erlassen | LP/Nerven bis zum Mittelwert aller Anteile anheben | 114 / 5 | 600 | [F:1986](../../src/data/packs/sequenzen/faehigkeiten2.json#L1986) |
| Moor 2 | Vergessensufer | H 40 % eigenes Maximum pro Spieler | 93 / 4 | 480 | [F:2211](../../src/data/packs/sequenzen/faehigkeiten2.json#L2211) |
| Uhr 4 | Sekundenschatten | H bis zur höheren LP-Zahl des Rückblicks (10 s) | 54 / 3 | 420 | [F:2398](../../src/data/packs/sequenzen/faehigkeiten2.json#L2398) |
| Uhr 1 | Fehlender Strich | H bis zur höheren LP-Zahl des Rückblicks (20 s) | 133 / 5 | 600 | [F:2494](../../src/data/packs/sequenzen/faehigkeiten2.json#L2494) |

Die Waage zahlt erst die Nervenkosten. Anschließend bildet sie den Mittelwert aus eigenem LP- und Nervenfüllstand, im Koop aus allen vier Füllständen. Liegt der LP-Anteil eines Spielers darunter, erhält er die Differenz bis zu seinem gerundeten Ziel-LP-Wert. Höhere Werte bleiben erhalten. Kessels Kreislauf füllt zuerst beide Spieler bis zum jeweiligen Maximum. Die nachgeschaltete Heilung für nahe, gewöhnliche Kartengegner findet deshalb im üblichen Ablauf keinen weiteren freien LP-Platz. Abwärme zieht ihre zwei Mittel aus den drei Verbrauchsgütern mit dem höchsten Heilgrundwert. Belege in `src/core/Talents.js:123–137,168–172,212–238` und `src/world/WeltGimmicks.js:229–239`.

## Passive Abwehr und indirekter Schutz

| Mechanik | Auswirkung auf den Vergleich | Fundstelle |
|---|---|---|
| Kessel, Heilmittel | Seq 9 ×1,50, zusätzlich ab Seq 6 ×1,30 und ab Seq 4 ×1,50. Ein Kessel auf Seq 4 erhält dadurch ×2,925 auf Heilmittel vor weiteren Modifikatoren. Der Trankbonus steckt nicht in den festen H-Werten der Kampffertigkeiten. | `src/data/pathways.json:868–870,967–969`, `src/core/Pathways.js:149,437–443`, `src/core/GameState.js:942` |
| Moor, Relikt des Verfalls | Beim Seq-4-Ritual bereits vor dem Aufstieg formbar. Der wirksame Kern gewährt +100 Max-LP und ×0,80 eingehenden LP-Schaden. Pro Rundenwechsel ohne eigene Aktion 6 % des Trägermaximums für den stehenden Träger und 3 % des Partnermaximums für den stehenden Partner, jeweils gerundet, mindestens 1. Überlebensprüfung, Blutung und Zerfall laufen vor der Regeneration. | `src/core/Seq4.js:780–815,819–826`, `src/core/Artifacts.js:29–37,104–116`, `src/core/CombatRunde.js:38–83,104–112` |
| Moor, Verdauung | Ab Seq 5 bis zu fünf tatsächliche Heilereignisse à 0,20 und sechs Abfangereignisse à 0,05 Basis-Prozentpunkten pro Spieler und Kampf. Die Obergrenzen gelten für Verdauung. Heilung und Schild lassen sich bei genügend AP/Nerven weiter einsetzen. | `src/core/Pathways.js:317,332`, `src/core/CombatFertigkeit.js:162–195`, `src/core/CombatGegner.js:345–349` |
| Alle Pfade, hohe Durchbrüche | Für Seq 4/3/2/1 kommt jeweils ×0,70/0,90/0,70/0,85 auf den eingehenden LP-Schaden hinzu. Die Aktionsschilde gehen zuvor vom eingehenden Treffer ab. Bei Seq 4 erhalten ferner Eisen und Waage je ×0,85. Bei Seq 2 erhalten Laterne, Echo und Waage je ×0,80, Faden ×0,65. | `src/core/Pathways.js:105,116,126,137,150–152,163–169,437–443`, `src/data/sequenzen.js:19–24`, `src/core/CombatGegner.js:342–352`, `src/core/GameState.js:909–914` |
| Faden, Schlüssel und Uhr | Die drei Nullzeilen der Kampftafel haben eigene Abwehr. Fadens Bruchvorhersage, Schlüssels Schattenhaut und Uhrs Gangreserve setzen `evading`. Beim nächsten gegnerischen Angriff wird ein verfehlter Abwehrdruck für jeden betroffenen Schlag als Ausweichen gewertet. Ausweichen kann durch die jeweilige Ritualregel verboten sein. Das Flag endet nach dem gegnerischen Zug. Erfolgreich vermiedene LP-Verluste sind separat von Heilung und Schilden zu zählen. | `src/data/packs/sequenzen/faehigkeiten2.json:390–397,1514–1521,2339–2346`, `src/core/CombatFertigkeit.js:354`, `src/core/CombatGegner.js:304–310,337–340,365–369` |

Der Schild schützt vor direkten, durchgelassenen Treffern. Bereits ausgelöste Blutung und der prozentuale Zerfall im Moor-Ritual rufen am Rundenende direkt `state.damage` auf. Ein zuerst vollständig abgefangener Treffer legt dagegen keine neue Blutung an. Belege in `src/core/CombatGegner.js:345–356` und `src/core/CombatRunde.js:52–61`.

## Zwei reproduzierbare Grenzfälle

Beide Einzelzüge lassen sich mit `new GameState(loadContent())`, `new Combat(state, id)` und `combat.useSkill(id, grades)` nachstellen. Grundzustand ist Solo mit Startinventar. Die gesetzten Rest-LP und AP stellen einen bereits laufenden Kampf nach. Beobachtet wird jeweils der einzelne Einsatz.

| Zustand vor dem Zug | Aktion | Beobachtung | Fundstelle |
|---|---|---|---|
| Echo Seq 7, 65 % Verdauung, volle Nerven, 1 eigener LP. `miss_wren` hat 1 Rest-LP, der Spieler 6 AP. | `useSkill('seelenfaden', ['meister'])` | Ziel 1 → 0 LP, Echo 1 → 12 LP. Die Fertigkeit gibt 11 Schaden zurück und heilt um 11. Die Rundengrenze kann Raub reduzieren, der letzte Rest-LP des Ziels begrenzt ihn hier nicht. | `src/data/packs/sequenzen/faehigkeiten2.json:776–784`, `src/core/CombatGegner.js:53–70,85`, `src/core/CombatFertigkeit.js:269–275,352` |
| Moor Seq 2, 100 % Verdauung, 1/330 LP, volle Nerven, 0 Schild. Laufende Prüfung zur Seq 1 mit `hoch = {active:true, step:2, guardian:true}`. `new Combat(state, state.hochWaechter().id)`, AP auf `combat.apMax`. | `useSkill('moor_hoch_4', ['good', 'good'])` | Trotz 329 fehlender LP bleibt die Heilung gesperrt. Der Schild steigt von 0 auf 52. Mit aktivem Moorkern (Reliktgrundwerte) und Gestalt ergibt derselbe Zug bei 1/430 LP ebenfalls 0 Heilung, aber 60 Schild. Die Fertigkeit behandelt die gesamte fehlgeschlagene Heilung als Überheilung. | `src/data/seqHoch.js:222–226`, `src/core/SeqHoch.js:235–247`, `src/core/Seq4.js:341–343`, `src/core/GameState.js:896–905`, `src/core/CombatFertigkeit.js:31,335–349`, `src/core/CombatGruppe.js:257–265`, `src/data/packs/sequenzen/neue_pfade.json:674–677` |

## Fundstellen der Pfaddaten

- **P** · `src/data/pathways.json`.
- **N** · `src/data/packs/sequenzen/neue_pfade.json`.
- **H** · `src/data/packs/sequenzen/seq_4_bis_1.json`.
- **F** · `src/data/packs/sequenzen/faehigkeiten2.json`.

Die Zahlen der Fähigkeiten verweisen jeweils auf den Anfang ihres Datenobjekts. Spielwerte und Kampftakte beziehen sich auf den im Hauptbericht angegebenen Prüfstand.

# Kampfprotokoll: echte Kämpfe gegen die Simulation

Das Spiel schreibt jeden echten Kampf mit (nicht Übungen, nicht das Training mit Holt, nicht Sofortsiege vor der
mythischen Gestalt). Gespeichert wird pro Gerät, höchstens die letzten 150 Kämpfe, nicht im Spielstand und nicht
in der Cloud. Spielwerte ändert das Protokoll nicht.

## Beim Playtest

1. Ganz normal spielen, allein oder im Koop.
2. Pausenmenü → **Statistik** → ganz unten **Kampfprotokoll** → **Exportieren**. Der Browser lädt
   `kampfprotokoll-<Datum>.json` herunter.
3. Vor einer neuen Testreihe dort **Leeren** (zweimal klicken), damit nur die neuen Kämpfe drin sind.
4. Testmodus-Kämpfe sind markiert und werden beim Vergleich übersprungen (`--mit-test` nimmt sie mit).

## Vergleich mit der Simulation

```
node tools/sim/protokoll_vergleich.mjs kampfprotokoll.json --md bericht.md
```

Optionen: `--seeds 30` (Sim-Läufe je Kampf und Spielertyp), `--gegner miss_wren,felix_fight`, `--letzte 20`,
`--kalibrieren aus`, `--json out.json`.

Für jeden Kampf wird die Lage nachgebaut (Pfad, Sequenz, Verdauung, Gestalt, Waffe, Kleidung, Artefakte, Tränke,
Leben und Nerven zu Beginn, Begleiter, Wetter, Schwierigkeitsgrad, Schwachstelle, Koop) und mit drei Spielertypen gespielt:

- **Normal** und **Geübt**: die Spielertypen aus `tools/sim/kettlegate.mjs`.
- **Du**: Abwehr- und Takt-Streuung so eingestellt, dass die Sim über alle verglichenen Kämpfe genauso oft
  kassiert und genauso gut auf dem Taktbalken trifft wie du laut Protokoll.

Die Tabelle stellt je Kampf gegenüber: Sieg, Runden, Schaden je Runde, kassierte Schläge, Tränke. Das Urteil sagt,
wo die Sim danebenliegt (unterschätzt/überschätzt dich, deutlich mehr/weniger Runden, anderer Schaden je Runde).

## Was im Protokoll steht

Je Kampf: Gegner (mit Begleitern), Rang, Kapitel, Ort, Gebiet, Gegnerleben, Koop-Aufschlag, Schadensdeckel je
Runde, Panzer, Schwachstelle, Wetter, laufende Prüfung, Schwierigkeitsgrad, Kampftempo (Barrierefreiheit), Testmodus, Ausgang, Runden,
Dauer, Überfall. Je Spieler: Pfad, Sequenz, Verdauung, Gestalt, Waffe (mit Angriffswert), Kleidung, Artefakte,
Tränke, Leben/Nerven/Unruhe zu Beginn und Leben am Ende, wichtige Passive, Schaden (und am Deckel abgeprallter
Schaden), pariert/ausgewichen/kassiert, perfekte Ausweicher, Taktbewertungen (Meister/Perfekt/Gut/Daneben),
Fertigkeiten, Gegenstände, Gegenschläge. Dazu der Verlauf je Runde (höchstens 60 Runden): Schaden je Spieler,
Brand/Gift, kassierter Schaden, Leben beider Seiten.

## Grenzen

- Prüfungsregeln (Rituale, Seq-4/5-Prüfungen) hängen an Spielstand-Flags und werden nicht nachgebaut; solche Kämpfe
  sind im Bericht markiert.
- Die Zugwahl der Sim ist eine Näherung (erwarteter Nutzen), nicht deine eigene.
- Starlings zwei Phasen (und andere Folgekämpfe) sind zwei Einträge und werden einzeln verglichen.

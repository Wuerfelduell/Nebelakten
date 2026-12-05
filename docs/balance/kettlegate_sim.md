# Kettlegate-Balance: realistische Simulation (Stand 29.11.2026)

Werkzeug: `node tools/sim/kettlegate.mjs --parallel 4 --json ergebnis.json`, Bericht: `node tools/sim/kettlegate_bericht.mjs ergebnis.json`.
Es wurden **keine Spielwerte geändert**. Die Sim spielt jeden Kampf mit der echten Kampflogik (GameState + Combat.js); nachgebaut ist nur der Mensch an der Tastatur.

## Annahmen (nach Sebs Antworten)

- **Spielertypen:** *Normal* kassiert etwa jeden dritten Schlag (frühere „geübt“-Werte). *Geübt* (Seb + Kollege) kassiert 1–2 Treffer je Kampf. Kein Anfänger.
- **Zielwert:** Ein normaler Spieler soll einen Boss etwa im 2. Versuch schaffen, also rund 50 % je Versuch.
- **Sequenz:** *planmäßig* Fall 4 Seq 9, Fall 5/6 Seq 8, Fall 7–9 Seq 7. *schnell* eine Stufe voraus (Fall 7–9 Seq 6, wie euer erster Run).
- **Ausrüstung:** Zirkelwaffen Ritualdolch + Bannglocke (die Sim nimmt je Gegner die stärkere), Mantel + Hut aus dem Laden, Schadens-Artefakte aus der Asservatenkammer nach Ansehen: Fall 4 Richterhammer, Fall 5/6 + Rahmenloser Spiegel, ab Fall 7 + Augenbinde der Odile. 10 Tonikum dabei, keine Schadens-Items. Schwachstelle aus den Ermittlungen bekannt.
- **Koop:** alle 45 Paare verschiedener Pfade.
- **Zugwahl:** stärkste Fertigkeit nach erwartetem Nutzen, spart Konzentration für große Fertigkeiten, hält Nerven fürs Ausweichen zurück, heilt unter 45 % Leben.
- 30 Durchläufe je Kampf, Pfad, Spielertyp und Verlauf (insgesamt rund 320.000 Kämpfe).

## Die wichtigsten Befunde

1. **Kettlegate ist für einen normalen Spieler mit dieser Ausrüstung zu leicht.** Alle Nicht-Boss-Kämpfe gewinnt er praktisch immer (Ø 100 %), Geübte sowieso. Das deckt sich mit eurer Erfahrung („sonst werden alle Parties geschafft“).
2. **Nur drei Kämpfe sind überhaupt gefährlich**, alle drei liegen aber über dem Ziel von ~50 % (Normal, allein, planmäßig): Miss Wren Ø 80 %, Der dreizehnte Gast Ø 81 %, Starling (beide Phasen) Ø 90 %. Mit dem schnellen Verlauf (Seq 6) 89–99 %.
3. **Warum Bosse leicht wirken, obwohl der Schaden der Spieler kaum zählt:** Die Rundenbremse `max_round_dmg` (Bosse 20 % ihrer Leben je Runde) legt die Kampfdauer fest. Miss Wren und der Gast dauern bei *allen* Pfaden 5–6 Runden, Starling 10–11. Mehr Schaden (Artefakte, Waffe, Pfad) macht Bosse also nicht kürzer; schwer werden sie nur über die Schläge, die man in diesen 5 Runden kassiert.
4. **Heiltränke sind fast egal.** Ein normaler Spieler trinkt im Schnitt unter 1 Tonikum je Boss. Mit 10, 3 oder 0 Tränken ändert sich die Siegchance kaum (Wren 80/80/73 %, Gast 81/81/72 %). Wer stirbt, stirbt an einem einzigen Gegnerzug mit vielen Schlägen (Kombo + Nachsetzer), nicht an fehlender Heilung.
5. **Pfade mit wenig Leben fallen bei Bossen ab.** Echo gegen Miss Wren 47 %, Faden und Waage 70 %, Schlüssel gegen den Gast 63 % und gegen Starling 73 %. Grund: Echo, Faden, Maske, Schlüssel und Uhr haben auf Seq 7 nur 56–60 Leben, mit Augenbinde (−15 Leben) nur 41–45, Eisen auch mit Augenbinde noch 67. Ein Kombo-Angriff von Wren nimmt 40+.
6. **Zu zweit ist es leichter als allein, nicht schwerer.** Bei Bossen gewinnt jedes Paar fast immer (Wren Ø 100 %, Gast 99 %, Starling 98 %). Der Gegner hat zwar mehr Leben, aber die Rundenbremse wächst mit, die Kampfdauer bleibt gleich, und seine Schläge verteilen sich auf zwei Spieler. Schwächstes Paar: Starling mit 87 %.
7. **Fall 1–3 (ohne Pfad)** mit Dienstschlagstock und Tränken: alles ≥ 97 %.

## Was die Simulation (noch) vereinfacht

- **Timing ist ein Modell:** Druckzeit normalverteilt um den Einschlag. Wie tückisch jede Ringkurve ist (z. B. Doppelfinte schwerer als linear), habe ich geschätzt. Die Fenster selbst kommen aus dem Spiel.
- **Unruhe, Geistsicht, Verdauung und die Welt zwischen den Kämpfen** rechnet die Sim nicht. Jeder Kampf startet mit vollen Leben und Nerven (außer Starlings zweite Phase, die direkt anschließt). Dass 3 Artefakte nur mit Ruhetee tragbar sind, ist als gegeben angenommen.
- **Feste Ausrüstung je Fall** statt echtem Geld- und Beuteverlauf. Die drei Artefakte sind meine Wahl aus der Asservatenkammer; mit Treffen-Artefakten (Eiserne Zunge, Schwarzer Docht) wäre der Schaden höher, was wegen der Rundenbremse bei Bossen aber kaum etwas ändert.
- **Zugwahl ist eine Heuristik**, kein perfekter Spieler. Sie schätzt den Nutzen, der echte Schaden kommt aus Combat.js.
- **Keine Flucht, keine Schadens-Items, keine Gruppenkämpfe außer denen aus den Daten.** Die Sekten (Rostbrüder, Schleier) sind ohne Pfad gerechnet, weil die Tests sie so ansetzen.

## Für Seb zum Entscheiden

Ich habe nichts geändert. Mögliche Stellschrauben, falls du Bosse näher an „2. Versuch“ willst (jeweils mit Blick auf die Gegner danach, also Wexmoor):
- mehr Wucht pro Boss-Zug (Schaden oder mehr Schläge je Kombo) statt mehr Leben, weil Leben wegen der Rundenbremse nichts ändert;
- die Rundenbremse etwas lockern und dafür mehr Leben, damit Schaden und Artefakte wieder zählen;
- Koop: Bosse zu zweit etwas härter (z. B. öfter Flächenangriffe), weil zu zweit fast alles fällt;
- leichte Pfade (Echo, Faden, Schlüssel) bei Leben etwas anheben, falls der Abstand zu Eisen zu groß wirkt.

---


## Auffälligkeiten

- Der dreizehnte Gast (Fall 6, planmäßig): Normal allein Ø 81 % je Versuch, Ziel ~50 %: deutlich zu leicht. Schwächste Pfade: Schlüssel 63 %, Laterne 70 %, Echo 77 %.
- Professor Lucius Starling (Fall 9, planmäßig): Normal allein Ø 90 % je Versuch, Ziel ~50 %: deutlich zu leicht. Schwächste Pfade: Schlüssel 73 %, Echo 83 %, Waage 83 %.
- Der dreizehnte Gast (Fall 6, schnell): Normal allein Ø 89 % je Versuch, Ziel ~50 %: deutlich zu leicht. Schwächste Pfade: Laterne 73 %, Schlüssel 80 %, Uhr 83 %.
- Miss Imogen Wren (Fall 8, schnell): Normal allein Ø 93 % je Versuch, Ziel ~50 %: deutlich zu leicht. Schwächste Pfade: Schlüssel 83 %, Laterne 87 %, Faden 87 %.
- Professor Lucius Starling (Fall 9, schnell): Normal allein Ø 99 % je Versuch, Ziel ~50 %: deutlich zu leicht. Schwächste Pfade: Echo 93 %, Faden 97 %, Laterne 100 %.
- Miss Imogen Wren (Fall 8, planmäßig): Pfad fällt ab: Echo 47 % (Median 87 %).
- Miss Imogen Wren (Fall 8, planmäßig): Normal allein Ø 80 % je Versuch. Schwächste Pfade: Echo 47 %, Faden 70 %, Waage 70 %.
- Alle Nicht-Boss-Kämpfe (Normal, allein): Ø 100 % Siegchance.

## ohne Pfad, Spielertyp Normal

| Fall | Kampf | Art | ohne Pfad | Koop |
|---|---|---|---|---|
| 1–3 | Aschewächter | Story | 100/3 | 100 (100) |
| 1–3 | Chorfanatiker | Story | 100/3 | 100 (100) |
| 1–3 | Constable Rook | Story | 100/4 | 100 (100) |
| 1–3 | Nebelhund | Neben | 100/3 | 100 (100) |
| 1–3 | Aktenfresser | Neben | 100/3 | 100 (100) |
| 1–3 | Silas der Falschspieler | Neben | 100/4 | 100 (100) |
| 1–3 | Spiegelschatten | Neben | 100/3 | 100 (100) |
| 1–3 | Grubenkämpfer | Neben | 100/4 | 100 (100) |
| 1–3 | Rostbruder-Kettenträger | Neben | 100/4 | 100 (100) |
| 1–3 | Rostbruder-Hakenwerfer | Neben | 100/4 | 100 (100) |
| 1–3 | Bellamy, der Rostschmied | Neben | 100/4 | 100 (100) |
| 1–3 | Vater Odo Harn | Neben | 97/3 | 100 (100) |
| 1–3 | Schleierseherin | Neben | 100/4 | 100 (100) |
| 1–3 | Mutter Ysolde | Neben | 100/3 | 100 (100) |

## ohne Pfad, Spielertyp Geübt

| Fall | Kampf | Art | ohne Pfad | Koop |
|---|---|---|---|---|
| 1–3 | Aschewächter | Story | 100/2 | 100 (100) |
| 1–3 | Chorfanatiker | Story | 100/3 | 100 (100) |
| 1–3 | Constable Rook | Story | 100/3 | 100 (100) |
| 1–3 | Nebelhund | Neben | 100/2 | 100 (100) |
| 1–3 | Aktenfresser | Neben | 100/2 | 100 (100) |
| 1–3 | Silas der Falschspieler | Neben | 100/3 | 100 (100) |
| 1–3 | Spiegelschatten | Neben | 100/2 | 100 (100) |
| 1–3 | Grubenkämpfer | Neben | 100/3 | 100 (100) |
| 1–3 | Rostbruder-Kettenträger | Neben | 100/4 | 100 (100) |
| 1–3 | Rostbruder-Hakenwerfer | Neben | 100/3 | 100 (100) |
| 1–3 | Bellamy, der Rostschmied | Neben | 100/3 | 100 (100) |
| 1–3 | Vater Odo Harn | Neben | 100/3 | 100 (100) |
| 1–3 | Schleierseherin | Neben | 100/3 | 100 (100) |
| 1–3 | Mutter Ysolde | Neben | 100/3 | 100 (100) |

## planmäßig, Spielertyp Normal

| Fall | Kampf | Art | Laterne | Kessel | Moor | Faden | Eisen | Uhr | Maske | Schlüssel | Echo | Waage | Koop |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | Gasgeist | Story | 100/3 | 93/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 93/3 | 100 (100) |
| 4 | Felix Dunmore | Story | 100/5 | 90/5 | 100/5 | 90/5 | 100/5 | 100/5 | 97/5 | 93/5 | 90/5 | 90/5 | 100 (100) |
| 4 | Kanalkröte | Neben | 90/4 | 97/4 | 100/4 | 93/4 | 100/3 | 93/4 | 100/4 | 93/3 | 83/4 | 90/4 | 100 (100) |
| 4 | Uhrwerkwächter | Neben | 97/4 | 100/4 | 100/4 | 100/3 | 100/3 | 97/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Der Maskenspieler | Neben | 100/5 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 4 | Knox, der Schlachtergehilfe | Neben | 100/5 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 4 | Chor der Seiten | Neben | 100/2 | 100/2 | 100/2 | 100/1 | 100/1 | 100/2 | 100/1 | 100/1 | 100/1 | 100/2 | 100 (100) |
| 4 | Moorleiche | Gebiet marsch | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/1 | 100/2 | 100/2 | 100 (100) |
| 4 | Uralte Moorleiche | Gebiet marsch Elite | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Moorkönigin | Gebiet marsch Boss | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (97) |
| 4 | Knochenwurm | Gebiet katakomben | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Ahnenwurm | Gebiet katakomben Elite | 97/3 | 100/3 | 100/3 | 100/2 | 100/2 | 97/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100 (100) |
| 4 | Ossuarwächter | Gebiet katakomben Boss | 100/4 | 97/4 | 97/4 | 90/3 | 100/3 | 100/4 | 100/4 | 97/3 | 100/4 | 97/4 | 100 (97) |
| 5 | Chorwächter | Story | 100/7 | 100/5 | 100/5 | 100/4 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 5 | Stimmenfresser | Story | 100/3 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/4 | 100 (100) |
| 5 | Bronzener Engel | Story | 100/5 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/4 | 100/5 | 100 (100) |
| 5 | Schnabelmaske | Gebiet pestgassen | 100/3 | 100/3 | 100/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100/2 | 100/3 | 100/3 | 100 (100) |
| 5 | Oberarzt der Schnabelmasken | Gebiet pestgassen Elite | 100/5 | 97/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100/3 | 97/4 | 97/4 | 100 (100) |
| 5 | Rattenkönig | Gebiet pestgassen Boss | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 97/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Schattenabzug | Story | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/4 | 100 (100) |
| 6 | Negativgeist | Story | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/4 | 100 (100) |
| 6 | Silberbadschleim | Story | 100/3 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/4 | 100 (100) |
| 6 | Dr. Horatio Pratt | Story | 100/6 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 6 | Der dreizehnte Gast | Story Boss | 70/6 | 90/6 | 87/6 | 90/6 | 93/6 | 83/6 | 80/6 | 63/6 | 77/6 | 80/6 | 99 (93) |
| 6 | Rußgeist im Lohnschlot | Neben | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Gasgeist am hinteren Ventil | Neben | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/4 | 100 (100) |
| 6 | Verfangener Rattenschwarm | Neben | 100/6 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 6 | Leda Marn, die Siegelbrecherin | Neben | 100/8 | 100/6 | 100/6 | 100/5 | 100/5 | 100/6 | 100/6 | 100/5 | 100/6 | 100/6 | 100 (100) |
| 6 | Bramwell Silt, der Schichtdieb | Neben | 100/10 | 100/7 | 100/7 | 100/5 | 100/6 | 100/7 | 100/7 | 100/6 | 100/7 | 100/7 | 100 (100) |
| 6 | Nessa Rusk, die Pfandvögtin | Neben | 100/9 | 100/6 | 100/7 | 100/5 | 100/6 | 100/7 | 100/6 | 100/6 | 100/6 | 100/6 | 100 (100) |
| 7 | Der Ertrunkene | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 7 | Der Pfandeintreiber | Story | 100/8 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 7 | Glaskrähe | Gebiet kraterwald | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Spiegelkrähe | Gebiet kraterwald Elite | 100/1 | 100/2 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Sternhirsch | Gebiet kraterwald Boss | 100/2 | 100/3 | 100/3 | 100/2 | 100/2 | 97/3 | 100/3 | 97/3 | 97/3 | 100/3 | 100 (100) |
| 8 | Gewebe aus Traumfäden | Story | 97/5 | 100/5 | 100/5 | 97/5 | 100/5 | 90/5 | 97/5 | 100/5 | 87/5 | 97/5 | 100 (100) |
| 8 | Miss Imogen Wren | Story Boss | 90/5 | 93/5 | 90/5 | 70/5 | 90/5 | 87/5 | 83/5 | 77/5 | 47/5 | 70/5 | 100 (97) |
| 9 | Gefallenes Sternlicht | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 9 | Professor Lucius Starling | Story Boss | 90/11 | 93/11 | 100/11 | 90/11 | 100/11 | 87/11 | 100/10 | 73/11 | 83/11 | 83/11 | 98 (87) |

## planmäßig, Spielertyp Geübt

| Fall | Kampf | Art | Laterne | Kessel | Moor | Faden | Eisen | Uhr | Maske | Schlüssel | Echo | Waage | Koop |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | Gasgeist | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 4 | Felix Dunmore | Story | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 4 | Kanalkröte | Neben | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Uhrwerkwächter | Neben | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Der Maskenspieler | Neben | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Knox, der Schlachtergehilfe | Neben | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 4 | Chor der Seiten | Neben | 100/2 | 100/1 | 100/1 | 100/1 | 100/1 | 100/2 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 4 | Moorleiche | Gebiet marsch | 100/2 | 100/2 | 100/2 | 100/1 | 100/1 | 100/2 | 100/1 | 100/1 | 100/2 | 100/2 | 100 (100) |
| 4 | Uralte Moorleiche | Gebiet marsch Elite | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Moorkönigin | Gebiet marsch Boss | 100/3 | 100/3 | 100/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100/2 | 100/3 | 100/3 | 100 (100) |
| 4 | Knochenwurm | Gebiet katakomben | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/1 | 100/2 | 100/2 | 100 (100) |
| 4 | Ahnenwurm | Gebiet katakomben Elite | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Ossuarwächter | Gebiet katakomben Boss | 100/3 | 100/3 | 100/3 | 97/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Chorwächter | Story | 100/6 | 100/5 | 100/5 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 5 | Stimmenfresser | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Bronzener Engel | Story | 100/4 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/4 | 100/5 | 100 (100) |
| 5 | Schnabelmaske | Gebiet pestgassen | 100/3 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 5 | Oberarzt der Schnabelmasken | Gebiet pestgassen Elite | 100/4 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Rattenkönig | Gebiet pestgassen Boss | 100/3 | 100/3 | 100/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100/2 | 100/3 | 100/3 | 100 (100) |
| 6 | Schattenabzug | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Negativgeist | Story | 100/3 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/4 | 100 (100) |
| 6 | Silberbadschleim | Story | 100/3 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/4 | 100 (100) |
| 6 | Dr. Horatio Pratt | Story | 100/5 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 6 | Der dreizehnte Gast | Story Boss | 97/6 | 97/6 | 100/6 | 97/6 | 100/6 | 100/6 | 100/6 | 100/6 | 100/6 | 97/6 | 100 (100) |
| 6 | Rußgeist im Lohnschlot | Neben | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Gasgeist am hinteren Ventil | Neben | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Verfangener Rattenschwarm | Neben | 100/5 | 100/5 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 6 | Leda Marn, die Siegelbrecherin | Neben | 100/7 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 6 | Bramwell Silt, der Schichtdieb | Neben | 100/8 | 100/5 | 100/5 | 100/5 | 100/5 | 100/6 | 100/5 | 100/5 | 100/6 | 100/5 | 100 (100) |
| 6 | Nessa Rusk, die Pfandvögtin | Neben | 100/8 | 100/5 | 100/5 | 100/5 | 100/5 | 100/6 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 7 | Der Ertrunkene | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 7 | Der Pfandeintreiber | Story | 100/6 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/5 | 100 (100) |
| 7 | Glaskrähe | Gebiet kraterwald | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Spiegelkrähe | Gebiet kraterwald Elite | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Sternhirsch | Gebiet kraterwald Boss | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 8 | Gewebe aus Traumfäden | Story | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 8 | Miss Imogen Wren | Story Boss | 93/5 | 100/5 | 100/5 | 87/5 | 100/5 | 97/5 | 100/5 | 90/5 | 93/5 | 97/5 | 100 (100) |
| 9 | Gefallenes Sternlicht | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 9 | Professor Lucius Starling | Story Boss | 97/11 | 100/11 | 100/11 | 97/11 | 100/11 | 100/11 | 100/10 | 90/11 | 97/11 | 100/11 | 100 (100) |

## schnell, Spielertyp Normal

| Fall | Kampf | Art | Laterne | Kessel | Moor | Faden | Eisen | Uhr | Maske | Schlüssel | Echo | Waage | Koop |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | Gasgeist | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 4 | Felix Dunmore | Story | 100/5 | 93/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 97/5 | 100 (100) |
| 4 | Kanalkröte | Neben | 100/4 | 100/4 | 100/4 | 97/4 | 100/3 | 100/4 | 100/4 | 100/3 | 87/4 | 100/4 | 100 (100) |
| 4 | Uhrwerkwächter | Neben | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Der Maskenspieler | Neben | 100/5 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 4 | Knox, der Schlachtergehilfe | Neben | 100/6 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 4 | Chor der Seiten | Neben | 100/1 | 100/2 | 100/2 | 100/1 | 100/1 | 100/2 | 100/1 | 100/1 | 100/1 | 100/2 | 100 (100) |
| 4 | Moorleiche | Gebiet marsch | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/1 | 100/2 | 100/2 | 100 (100) |
| 4 | Uralte Moorleiche | Gebiet marsch Elite | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Moorkönigin | Gebiet marsch Boss | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (97) |
| 4 | Knochenwurm | Gebiet katakomben | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Ahnenwurm | Gebiet katakomben Elite | 100/2 | 100/3 | 100/3 | 100/2 | 100/2 | 100/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100 (100) |
| 4 | Ossuarwächter | Gebiet katakomben Boss | 100/3 | 97/4 | 100/4 | 97/3 | 100/3 | 100/4 | 100/4 | 100/3 | 93/4 | 97/4 | 100 (100) |
| 5 | Chorwächter | Story | 100/6 | 100/4 | 100/5 | 100/4 | 100/4 | 100/4 | 100/5 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 5 | Stimmenfresser | Story | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Bronzener Engel | Story | 100/4 | 100/4 | 100/5 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 5 | Schnabelmaske | Gebiet pestgassen | 100/3 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 5 | Oberarzt der Schnabelmasken | Gebiet pestgassen Elite | 100/5 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Rattenkönig | Gebiet pestgassen Boss | 100/3 | 100/3 | 100/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Schattenabzug | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Negativgeist | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Silberbadschleim | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Dr. Horatio Pratt | Story | 100/5 | 100/4 | 100/4 | 100/3 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 6 | Der dreizehnte Gast | Story Boss | 73/6 | 97/6 | 97/6 | 90/6 | 97/6 | 83/6 | 97/6 | 80/6 | 87/6 | 90/6 | 100 (100) |
| 6 | Rußgeist im Lohnschlot | Neben | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Gasgeist am hinteren Ventil | Neben | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Verfangener Rattenschwarm | Neben | 100/5 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 6 | Leda Marn, die Siegelbrecherin | Neben | 100/7 | 100/5 | 100/6 | 100/4 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 6 | Bramwell Silt, der Schichtdieb | Neben | 100/8 | 100/6 | 100/6 | 100/5 | 100/5 | 100/6 | 100/6 | 100/5 | 100/6 | 100/6 | 100 (100) |
| 6 | Nessa Rusk, die Pfandvögtin | Neben | 100/8 | 100/5 | 100/6 | 100/5 | 100/5 | 100/6 | 100/6 | 100/5 | 100/6 | 100/6 | 100 (100) |
| 7 | Der Ertrunkene | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 7 | Der Pfandeintreiber | Story | 100/6 | 100/4 | 100/5 | 100/4 | 100/4 | 100/4 | 100/5 | 100/4 | 100/5 | 100/5 | 100 (100) |
| 7 | Glaskrähe | Gebiet kraterwald | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Spiegelkrähe | Gebiet kraterwald Elite | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Sternhirsch | Gebiet kraterwald Boss | 100/2 | 100/2 | 100/2 | 100/2 | 100/1 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 8 | Gewebe aus Traumfäden | Story | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 97/5 | 100/5 | 100 (100) |
| 8 | Miss Imogen Wren | Story Boss | 87/5 | 97/5 | 97/5 | 87/5 | 100/5 | 100/5 | 97/5 | 83/5 | 93/5 | 93/5 | 100 (97) |
| 9 | Gefallenes Sternlicht | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 9 | Professor Lucius Starling | Story Boss | 100/11 | 100/11 | 100/11 | 97/11 | 100/11 | 100/11 | 100/10 | 100/10 | 93/11 | 100/11 | 100 (97) |

## schnell, Spielertyp Geübt

| Fall | Kampf | Art | Laterne | Kessel | Moor | Faden | Eisen | Uhr | Maske | Schlüssel | Echo | Waage | Koop |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | Gasgeist | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 4 | Felix Dunmore | Story | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 4 | Kanalkröte | Neben | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Uhrwerkwächter | Neben | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Der Maskenspieler | Neben | 100/5 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/3 | 100/4 | 100/4 | 100 (100) |
| 4 | Knox, der Schlachtergehilfe | Neben | 100/5 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 4 | Chor der Seiten | Neben | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/2 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 4 | Moorleiche | Gebiet marsch | 100/2 | 100/2 | 100/2 | 100/1 | 100/1 | 100/2 | 100/1 | 100/1 | 100/2 | 100/2 | 100 (100) |
| 4 | Uralte Moorleiche | Gebiet marsch Elite | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Moorkönigin | Gebiet marsch Boss | 100/3 | 100/3 | 100/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100/2 | 100/3 | 100/3 | 100 (100) |
| 4 | Knochenwurm | Gebiet katakomben | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/1 | 100/2 | 100/2 | 100 (100) |
| 4 | Ahnenwurm | Gebiet katakomben Elite | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 4 | Ossuarwächter | Gebiet katakomben Boss | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Chorwächter | Story | 100/5 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 5 | Stimmenfresser | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Bronzener Engel | Story | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 5 | Schnabelmaske | Gebiet pestgassen | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 5 | Oberarzt der Schnabelmasken | Gebiet pestgassen Elite | 100/4 | 100/2 | 100/3 | 100/2 | 100/2 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 5 | Rattenkönig | Gebiet pestgassen Boss | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 6 | Schattenabzug | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Negativgeist | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Silberbadschleim | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Dr. Horatio Pratt | Story | 100/4 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/4 | 100/3 | 100/4 | 100/3 | 100 (100) |
| 6 | Der dreizehnte Gast | Story Boss | 100/6 | 100/6 | 100/6 | 100/6 | 100/6 | 100/6 | 100/6 | 97/6 | 100/6 | 100/6 | 100 (100) |
| 6 | Rußgeist im Lohnschlot | Neben | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Gasgeist am hinteren Ventil | Neben | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 6 | Verfangener Rattenschwarm | Neben | 100/4 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 6 | Leda Marn, die Siegelbrecherin | Neben | 100/6 | 100/5 | 100/5 | 100/4 | 100/4 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 6 | Bramwell Silt, der Schichtdieb | Neben | 100/7 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 6 | Nessa Rusk, die Pfandvögtin | Neben | 100/6 | 100/5 | 100/5 | 100/4 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 7 | Der Ertrunkene | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 7 | Der Pfandeintreiber | Story | 100/5 | 100/4 | 100/4 | 100/3 | 100/3 | 100/4 | 100/4 | 100/4 | 100/4 | 100/4 | 100 (100) |
| 7 | Glaskrähe | Gebiet kraterwald | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Spiegelkrähe | Gebiet kraterwald Elite | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100/1 | 100 (100) |
| 7 | Sternhirsch | Gebiet kraterwald Boss | 100/2 | 100/2 | 100/2 | 100/2 | 100/1 | 100/2 | 100/2 | 100/2 | 100/2 | 100/2 | 100 (100) |
| 8 | Gewebe aus Traumfäden | Story | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100/5 | 100 (100) |
| 8 | Miss Imogen Wren | Story Boss | 97/5 | 100/5 | 100/5 | 97/5 | 100/5 | 100/5 | 97/5 | 97/5 | 97/5 | 100/5 | 100 (97) |
| 9 | Gefallenes Sternlicht | Story | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100/3 | 100 (100) |
| 9 | Professor Lucius Starling | Story Boss | 100/11 | 100/11 | 100/11 | 100/11 | 100/11 | 100/11 | 100/10 | 100/10 | 100/11 | 100/11 | 100 (100) |

